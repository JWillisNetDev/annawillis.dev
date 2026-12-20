use laravel::auth::{Authenticated, Authorizable};
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::Relation;
use laravel::model::create;
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{AdminPolicy, PortfolioItem, User};

#[laravel::input]
#[validate(authenticated)]
pub struct SavePortfolio {
    pub portfolio_items: Vec<PortfolioRole>,
}

#[laravel::input]
#[validate(anyone)]
pub struct PortfolioRole {
    pub id: Option<u64>,
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(max_length(1000))]
    pub description: Option<String>,
    #[validate(required)]
    pub date_start: String,
    #[validate(required)]
    pub date_end: String,
    pub children: Vec<PortfolioChild>,
}

#[laravel::input]
#[validate(anyone)]
pub struct PortfolioChild {
    pub id: Option<u64>,
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(max_length(10000))]
    pub description: Option<String>,
}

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

pub async fn update(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<SavePortfolio>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::view_dashboard, ()).await?;

    validate_portfolio_hierarchy(&form).await?;

    for role in &form.portfolio_items {
        if role.date_start.parse::<laravel::time::Timestamp>().is_err()
            || role.date_end.parse::<laravel::time::Timestamp>().is_err()
        {
            invalid!(portfolio_items => "Every role must have valid from and to dates.");
        }
    }

    db::transaction(async |_| {
        let mut submitted_ids = std::collections::HashSet::new();
        for role in &form.portfolio_items {
            if let Some(id) = role.id {
                submitted_ids.insert(id);
            }
            for child in &role.children {
                if let Some(id) = child.id {
                    submitted_ids.insert(id);
                }
            }
        }

        let existing = PortfolioItem::query().get().await?;
        for item in existing {
            if !submitted_ids.contains(&item.id) {
                item.delete().await?;
            }
        }

        for (role_index, role) in form.portfolio_items.iter().enumerate() {
            let date_start = role.date_start.parse::<laravel::time::Timestamp>()?;
            let date_end = role.date_end.parse::<laravel::time::Timestamp>()?;
            let parent_id = match role.id {
                Some(id) => {
                    let mut existing = PortfolioItem::find_or_fail(id).await?;
                    update!(existing {
                        title: &role.title,
                        description: role.description.clone(),
                        date_start,
                        date_end,
                        child_of: None::<u64>,
                        order: role_index as i64,
                    })
                    .await?;
                    existing.id
                }
                None => {
                    let created = create!(PortfolioItem {
                        title: &role.title,
                        description: role.description.clone(),
                        child_of: None::<u64>,
                        date_start,
                        date_end,
                        order: role_index as i64,
                    })
                    .await?;
                    created.id
                }
            };

            for (child_index, child) in role.children.iter().enumerate() {
                let (child_date_start, child_date_end) = (date_start, date_end);
                match child.id {
                    Some(id) => {
                        let mut existing = PortfolioItem::find_or_fail(id).await?;
                        update!(existing {
                            title: &child.title,
                            description: child.description.clone(),
                            child_of: Some(parent_id),
                            date_start: child_date_start,
                            date_end: child_date_end,
                            order: child_index as i64,
                        })
                        .await?;
                    }
                    None => {
                        create!(PortfolioItem {
                            title: &child.title,
                            description: child.description.clone(),
                            child_of: Some(parent_id),
                            date_start: child_date_start,
                            date_end: child_date_end,
                            order: child_index as i64,
                        })
                        .await?;
                    }
                }
            }
        }

        Ok(())
    })
    .await?;

    Ok(Redirect::to("/admin/portfolio").with("status", "Portfolio saved"))
}

async fn validate_portfolio_hierarchy(form: &SavePortfolio) -> laravel::Result<()> {
    let mut submitted_ids = std::collections::HashSet::new();
    for role in &form.portfolio_items {
        if let Some(id) = role.id
            && !submitted_ids.insert(id)
        {
            invalid!(portfolio_items => "A portfolio role or child ID was submitted more than once.");
        }
        for child in &role.children {
            if let Some(id) = child.id
                && !submitted_ids.insert(id)
            {
                invalid!(portfolio_items => "A portfolio role or child ID was submitted more than once.");
            }
        }
    }

    let existing = PortfolioItem::query().get().await?;
    for role in &form.portfolio_items {
        if let Some(id) = role.id {
            let is_root = existing.iter().any(|item| item.id == id && item.child_of.is_none());
            if !is_root {
                invalid!(portfolio_items => "A submitted portfolio role ID is stale or does not identify a role.");
            }
        }

        for child in &role.children {
            if let Some(id) = child.id {
                let is_child = existing.iter().any(|item| item.id == id && item.child_of.is_some());
                if !is_child {
                    invalid!(portfolio_items => "A submitted portfolio item ID is stale or does not identify a child.");
                }
            }
        }
    }

    Ok(())
}
