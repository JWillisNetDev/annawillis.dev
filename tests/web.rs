use app::models::{PortfolioItem, Post, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

#[laravel::test]
async fn the_homepage_is_rendered(app: Application) {
    app.get("/")
        .await
        .assert_inertia()
        .component("Welcome")
        .equals("authenticated", false)
        .equals("is_admin", false);
}

#[laravel::test]
async fn the_blog_lists_posts_most_recent_first(app: Application) -> laravel::Result<()> {
    create!(Post {
        title: "Older Post",
        slug: "older-post",
        blurb: "An older post blurb.",
        content: "Older content",
        created_at: "2026-12-10T12:00:00Z".parse::<Timestamp>()?,
        updated_at: "2026-12-10T12:00:00Z".parse::<Timestamp>()?,
    })
    .await?;

    create!(Post {
        title: "Newest Post",
        slug: "newest-post",
        blurb: "A newest post blurb.",
        content: "Newest content",
        created_at: "2026-12-11T12:00:00Z".parse::<Timestamp>()?,
        updated_at: "2026-12-11T14:30:00Z".parse::<Timestamp>()?,
    })
    .await?;

    app.get("/blog")
        .await
        .assert_inertia()
        .component("Blog")
        .has_count("posts.data", 2)
        .first("posts.data", |post| {
            post.equals("title", "Newest Post")
                .equals("blurb", "A newest post blurb.")
                .equals("created_at", "2026-12-11T12:00:00Z")
                .equals("updated_at", "2026-12-11T14:30:00Z")
                .etc()
        });

    Ok(())
}

#[laravel::test]
async fn the_blog_post_show_page_renders_mdx_content(app: Application) -> laravel::Result<()> {
    let post = create!(Post {
        title: "MDX Post",
        slug: "mdx-post",
        blurb: "A post with rich content.",
        content: "# Hello\n\nThis is **MDX** content.",
    })
    .await?;

    app.get(&format!("/blog/{}", post.id))
        .await
        .assert_inertia()
        .component("Blog/Show")
        .equals("post.title", "MDX Post")
        .equals("post.blurb", "A post with rich content.")
        .equals("post.content", "# Hello\n\nThis is **MDX** content.");

    Ok(())
}

#[laravel::test]
async fn the_blog_paginates_posts(app: Application) -> laravel::Result<()> {
    for index in 0..11 {
        create!(Post {
            title: "Paginated Post",
            slug: format!("paginated-post-{index}"),
            blurb: "A paginated post blurb.",
            content: "Paginated content",
            created_at: "2026-12-11T12:00:00Z".parse::<Timestamp>()?,
            updated_at: "2026-12-11T12:00:00Z".parse::<Timestamp>()?,
        })
        .await?;
    }

    app.get("/blog?page=2")
        .await
        .assert_inertia()
        .component("Blog")
        .equals("posts.current_page", 2)
        .equals("posts.per_page", 10)
        .equals("posts.total", 11)
        .equals("posts.last_page", 2)
        .has_count("posts.data", 1);

    Ok(())
}

#[laravel::test]
async fn blog_seed_posts_command_creates_one_post_by_default(app: Application) -> laravel::Result<()> {
    app.command("blog:seed-posts")
        .await
        .assert_successful()
        .assert_error_output_contains("Created 1 blog post(s)");

    assert_eq!(Post::query().count().await?, 1);

    Ok(())
}

#[laravel::test]
async fn blog_seed_posts_command_accepts_short_and_long_count(app: Application) -> laravel::Result<()> {
    app.command_args(["blog:seed-posts", "-c", "5"])
        .await
        .assert_successful()
        .assert_error_output_contains("Created 5 blog post(s)");

    app.command_args(["blog:seed-posts", "--count", "3"])
        .await
        .assert_successful()
        .assert_error_output_contains("Created 3 blog post(s)");

    assert_eq!(Post::query().count().await?, 8);

    Ok(())
}

#[laravel::test]
async fn the_portfolio_lists_root_items_with_ordered_children(app: Application) -> laravel::Result<()> {
    create!(PortfolioItem {
        title: "Later Parent",
        description: None::<String>,
        child_of: None::<u64>,
        date_start: "2026-12-10T12:00:00Z".parse::<Timestamp>()?,
        date_end: "2026-12-11T12:00:00Z".parse::<Timestamp>()?,
        order: 2,
    })
    .await?;

    let first_parent = create!(PortfolioItem {
        title: "First Parent",
        description: Some("Parent description".to_string()),
        child_of: None::<u64>,
        date_start: "2026-12-01T12:00:00Z".parse::<Timestamp>()?,
        date_end: "2026-12-02T12:00:00Z".parse::<Timestamp>()?,
        order: 1,
    })
    .await?;

    create!(PortfolioItem {
        title: "Second Child",
        description: None::<String>,
        child_of: Some(first_parent.id),
        date_start: "2026-12-03T12:00:00Z".parse::<Timestamp>()?,
        date_end: "2026-12-04T12:00:00Z".parse::<Timestamp>()?,
        order: 2,
    })
    .await?;

    create!(PortfolioItem {
        title: "First Child",
        description: None::<String>,
        child_of: Some(first_parent.id),
        date_start: "2026-12-02T12:00:00Z".parse::<Timestamp>()?,
        date_end: "2026-12-03T12:00:00Z".parse::<Timestamp>()?,
        order: 1,
    })
    .await?;

    app.get("/portfolio")
        .await
        .assert_inertia()
        .component("Portfolio")
        .has_count("portfolio_items", 2)
        .first("portfolio_items", |item| {
            item.equals("title", "First Parent")
                .equals("description", "Parent description")
                .has_count("children", 2)
                .first("children", |child| child.equals("title", "First Child").etc())
                .etc()
        });

    Ok(())
}

#[laravel::test]
async fn administrators_receive_the_admin_shared_prop(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.get("/")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Welcome")
        .equals("authenticated", true)
        .equals("is_admin", true);

    Ok(())
}

#[laravel::test]
async fn non_administrators_do_not_receive_the_admin_shared_prop(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        is_admin: false,
    })
    .await?;

    app.get("/")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Welcome")
        .equals("authenticated", true)
        .equals("is_admin", false);

    Ok(())
}
