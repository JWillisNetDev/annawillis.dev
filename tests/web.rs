use app::models::{Post, User};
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
        blurb: "An older post blurb.",
        content: "Older content",
        created_at: "2026-12-10T12:00:00Z".parse::<Timestamp>()?,
        updated_at: "2026-12-10T12:00:00Z".parse::<Timestamp>()?,
    })
    .await?;

    create!(Post {
        title: "Newest Post",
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
        .has_count("posts", 2)
        .first("posts", |post| {
            post.equals("title", "Newest Post")
                .equals("blurb", "A newest post blurb.")
                .equals("created_at", "2026-12-11T12:00:00Z")
                .equals("updated_at", "2026-12-11T14:30:00Z")
                .etc()
        });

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
