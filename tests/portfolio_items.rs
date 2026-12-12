use app::models::PortfolioItem;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn creates_portfolio_items_with_children(app: Application) -> laravel::Result<()> {
    let parent = PortfolioItem::factory().create().await?;
    let child = create!(PortfolioItem {
        title: "Child project",
        description: None::<String>,
        child_of: Some(parent.id),
        date_start: laravel::now(),
        date_end: laravel::now(),
        order: 1,
    })
    .await?;

    let parent = PortfolioItem::query()
        .with(PortfolioItem::children)
        .find_or_fail(parent.id)
        .await?;

    assert_eq!(parent.children.len(), 1);
    assert_eq!(parent.children[0].id, child.id);
    assert_eq!(parent.children[0].child_of, Some(parent.id));

    app.assert_database_count("portfolio_items", 2).await;

    Ok(())
}
