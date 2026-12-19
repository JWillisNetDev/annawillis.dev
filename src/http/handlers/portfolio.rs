use laravel::auth::{Authenticated, Authorizable};
use laravel::inertia::{self, Page, props};
use laravel::model::Relation;

use crate::models::{AdminPolicy, PortfolioItem, User};

pub async fn index() -> laravel::Result<Page> {
    let portfolio_items = PortfolioItem::query()
        .filter(PortfolioItem::child_of.is_null())
        .order_by(PortfolioItem::order.asc())
        .order_by(PortfolioItem::id.asc())
        .with(PortfolioItem::children.query(|children| {
            children
                .order_by(PortfolioItem::order.asc())
                .order_by(PortfolioItem::id.asc())
        }))
        .get()
        .await?;

    Ok(inertia::render("Portfolio", props! { portfolio_items }))
}

pub async fn admin_index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    let portfolio_items = PortfolioItem::query()
        .filter(PortfolioItem::child_of.is_null())
        .order_by(PortfolioItem::order.asc())
        .order_by(PortfolioItem::id.asc())
        .with(PortfolioItem::children.query(|children| {
            children
                .order_by(PortfolioItem::order.asc())
                .order_by(PortfolioItem::id.asc())
        }))
        .get()
        .await?;

    Ok(inertia::render("Admin/Portfolio", props! { portfolio_items }))
}
