use app::models::{PortfolioItem, Post, User};
use laravel::model::{create, update};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_the_admin_login_page(app: Application) {
    app.get("/admin").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn user_emails_are_normalized_on_create_update_and_search(_app: Application) -> laravel::Result<()> {
    let mut user = create!(User::factory() {
        email: "UPPER@EXAMPLE.COM",
    })
    .await?;

    assert_eq!(user.email, "upper@example.com");

    update!(user {
        email: "CHANGED@EXAMPLE.COM",
    })
    .await?;

    assert_eq!(user.email, "changed@example.com");
    assert!(User::find_by_email("CHANGED@EXAMPLE.COM").await?.is_some());

    Ok(())
}

#[laravel::test]
async fn the_admin_login_page_is_rendered(app: Application) {
    app.get("/admin/login").await.assert_inertia().component("Admin/Login");
}

#[laravel::test]
async fn guests_are_redirected_from_the_create_post_page(app: Application) {
    app.get("/admin/blog").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn guests_are_redirected_from_the_portfolio_page(app: Application) {
    app.get("/admin/portfolio").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn administrators_can_render_the_portfolio_page(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.get("/admin/portfolio")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/Portfolio");

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_portfolio_save(app: Application) {
    app.put("/admin/portfolio").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn administrators_can_save_portfolio_roles_and_children(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.put("/admin/portfolio")
        .acting_as(&admin)
        .json(json!({
            "portfolio_items": [{
                "id": null,
                "title": "Senior Designer",
                "description": "Lead role",
                "date_start": "2024-03-01T00:00:00Z",
                "date_end": "2026-12-19T00:00:00Z",
                "children": [{
                    "id": null,
                    "title": "Design System",
                    "description": "# Built with MDX"
                }]
            }]
        }))
        .await
        .assert_redirect_to("/admin/portfolio");

    let parent = PortfolioItem::query()
        .filter(PortfolioItem::child_of.is_null())
        .first()
        .await?
        .expect("saved portfolio role");
    assert_eq!(parent.title, "Senior Designer");
    assert_eq!(parent.order, 0);

    let child = PortfolioItem::query()
        .filter(PortfolioItem::child_of.eq(parent.id))
        .first()
        .await?
        .expect("saved portfolio child");
    assert_eq!(child.title, "Design System");
    assert_eq!(child.description.as_deref(), Some("# Built with MDX"));
    assert_eq!(child.order, 0);

    app.assert_database_count("portfolio_items", 2).await;

    Ok(())
}

#[laravel::test]
async fn portfolio_save_rejects_duplicate_submitted_ids(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;
    let parent = PortfolioItem::factory().create().await?;

    app.put("/admin/portfolio")
        .acting_as(&admin)
        .json(json!({
            "portfolio_items": [
                {
                    "id": parent.id,
                    "title": "Role",
                    "description": null,
                    "date_start": "2024-03-01T00:00:00Z",
                    "date_end": "2026-12-19T00:00:00Z",
                    "children": []
                },
                {
                    "id": parent.id,
                    "title": "Duplicate role",
                    "description": null,
                    "date_start": "2024-03-01T00:00:00Z",
                    "date_end": "2026-12-19T00:00:00Z",
                    "children": []
                }
            ]
        }))
        .await
        .assert_invalid(&["portfolio_items"]);

    Ok(())
}

#[laravel::test]
async fn portfolio_save_rejects_root_ids_used_as_children(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;
    let parent = PortfolioItem::factory().create().await?;

    app.put("/admin/portfolio")
        .acting_as(&admin)
        .json(json!({
            "portfolio_items": [{
                "id": null,
                "title": "Role",
                "description": null,
                "date_start": "2024-03-01T00:00:00Z",
                "date_end": "2026-12-19T00:00:00Z",
                "children": [{
                    "id": parent.id,
                    "title": "Invalid child",
                    "description": null
                }]
            }]
        }))
        .await
        .assert_invalid(&["portfolio_items"]);

    Ok(())
}

#[laravel::test]
async fn portfolio_save_rejects_child_ids_used_as_roles(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;
    let parent = PortfolioItem::factory().create().await?;
    let child = create!(PortfolioItem {
        title: "Child",
        description: None::<String>,
        child_of: Some(parent.id),
        date_start: laravel::now(),
        date_end: laravel::now(),
        order: 0,
    })
    .await?;

    app.put("/admin/portfolio")
        .acting_as(&admin)
        .json(json!({
            "portfolio_items": [{
                "id": child.id,
                "title": "Invalid role",
                "description": null,
                "date_start": "2024-03-01T00:00:00Z",
                "date_end": "2026-12-19T00:00:00Z",
                "children": []
            }]
        }))
        .await
        .assert_invalid(&["portfolio_items"]);

    Ok(())
}

#[laravel::test]
async fn portfolio_save_rejects_stale_ids(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.put("/admin/portfolio")
        .acting_as(&admin)
        .json(json!({
            "portfolio_items": [{
                "id": u64::MAX,
                "title": "Stale role",
                "description": null,
                "date_start": "2024-03-01T00:00:00Z",
                "date_end": "2026-12-19T00:00:00Z",
                "children": []
            }]
        }))
        .await
        .assert_invalid(&["portfolio_items"]);

    Ok(())
}

#[laravel::test]
async fn administrators_can_delete_the_portfolio(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    let parent = PortfolioItem::factory().create().await?;
    create!(PortfolioItem {
        title: "Child",
        description: None::<String>,
        child_of: Some(parent.id),
        date_start: laravel::now(),
        date_end: laravel::now(),
        order: 0,
    })
    .await?;

    app.put("/admin/portfolio")
        .acting_as(&admin)
        .json(json!({ "portfolio_items": [] }))
        .await
        .assert_redirect_to("/admin/portfolio");

    app.assert_database_count("portfolio_items", 0).await;

    Ok(())
}

#[laravel::test]
async fn administrators_can_render_the_create_post_page(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.get("/admin/blog")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/CreatePost");

    Ok(())
}

#[laravel::test]
async fn non_administrators_cannot_create_posts(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/admin/blog").acting_as(&user).await.assert_forbidden();

    app.post("/admin/blog")
        .acting_as(&user)
        .form([
            ("title", "Forbidden post"),
            ("blurb", "This must not be created."),
            ("content", "Forbidden content"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn administrators_can_create_posts(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.post("/admin/blog")
        .acting_as(&admin)
        .form([
            ("title", "A new post"),
            ("blurb", "A short summary"),
            ("content", "The full post content"),
        ])
        .await
        .assert_redirect_to("/admin/blog");

    let post = app::models::Post::query()
        .first()
        .await?
        .expect("the post should be created");

    assert_eq!(post.title, "A new post");
    let prefix = "a-new-post";
    assert_eq!(&post.slug[..prefix.len()], prefix);
    assert_eq!(&post.slug[prefix.len()..prefix.len() + 1], "-");
    assert_eq!(post.blurb, "A short summary");
    assert_eq!(post.content, "The full post content");

    Ok(())
}

#[laravel::test]
async fn duplicate_post_titles_create_unique_slugs(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    create!(Post {
        title: "A new post",
        slug: "a-new-post",
        blurb: "An existing summary",
        content: "Existing content",
    })
    .await?;

    app.post("/admin/blog")
        .acting_as(&admin)
        .from("/admin/blog")
        .form([
            ("title", "A new post"),
            ("blurb", "A duplicate summary"),
            ("content", "Duplicate content"),
        ])
        .await
        .assert_redirect_to("/admin/blog");

    let posts = Post::query().get().await?;
    assert_eq!(posts.len(), 2);
    assert_ne!(posts[0].slug, posts[1].slug);

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_the_reset_password_page(app: Application) {
    app.get("/admin/reset-password")
        .await
        .assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn administrators_can_render_the_reset_password_page(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.get("/admin/reset-password")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/ResetPassword");

    Ok(())
}

#[laravel::test]
async fn administrators_can_change_their_password(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        email: "owner@example.com",
        is_admin: true,
        password: "old-password",
    })
    .await?;

    app.post("/admin/reset-password")
        .acting_as(&admin)
        .form([
            ("current_password", "old-password"),
            ("password", "new-password"),
            ("password_confirmation", "new-password"),
        ])
        .await
        .assert_redirect_to("/admin");

    app.post("/admin/logout")
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/login");

    app.post("/admin/login")
        .from("/admin/login")
        .form([("email", "owner@example.com"), ("password", "old-password")])
        .await
        .assert_redirect_back_with_errors(&["email"]);

    app.post("/admin/login")
        .form([("email", "owner@example.com"), ("password", "new-password")])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&admin);

    Ok(())
}

#[laravel::test]
async fn password_change_rejects_an_incorrect_old_password(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
        password: "old-password",
    })
    .await?;

    app.post("/admin/reset-password")
        .acting_as(&admin)
        .from("/admin/reset-password")
        .form([
            ("old_password", "wrong-password"),
            ("new_password", "new-password"),
            ("verify_new_password", "new-password"),
        ])
        .await
        .assert_redirect_back_with_errors(&["old_password"]);

    Ok(())
}

#[laravel::test]
async fn password_change_rejects_a_mismatched_verification(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
        password: "old-password",
    })
    .await?;

    app.post("/admin/reset-password")
        .acting_as(&admin)
        .from("/admin/reset-password")
        .form([
            ("old_password", "old-password"),
            ("new_password", "new-password"),
            ("verify_new_password", "different-password"),
        ])
        .await
        .assert_redirect_back_with_errors(&["new_password"]);

    Ok(())
}

#[laravel::test]
async fn password_change_rejects_standard_mismatched_verification(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
        password: "old-password",
    })
    .await?;

    app.post("/admin/reset-password")
        .acting_as(&admin)
        .from("/admin/reset-password")
        .form([
            ("current_password", "old-password"),
            ("password", "new-password"),
            ("password_confirmation", "different-password"),
        ])
        .await
        .assert_redirect_back_with_errors(&["password"]);

    Ok(())
}

#[laravel::test]
async fn guests_cannot_change_a_password(app: Application) {
    app.post("/admin/reset-password")
        .form([
            ("current_password", "old-password"),
            ("password", "new-password"),
            ("password_confirmation", "new-password"),
        ])
        .await
        .assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn administrators_can_log_out_and_are_redirected_to_the_login_page(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        is_admin: true,
    })
    .await?;

    app.post("/admin/logout")
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/login")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn non_admin_users_cannot_access_the_admin_page(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/admin").acting_as(&user).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn administrators_can_log_in_with_email_and_password(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        email: "owner@example.com",
        is_admin: true,
    })
    .await?;

    app.post("/admin/login")
        .form([("email", "OWNER@EXAMPLE.COM"), ("password", "password")])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&admin);

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/Index")
        .equals("authenticated", true)
        .equals("is_admin", true);

    Ok(())
}

#[laravel::test]
async fn non_admin_users_cannot_log_in_through_the_admin_page(app: Application) -> laravel::Result<()> {
    let _user = create!(User::factory() {
        email: "member@example.com",
        is_admin: false,
    })
    .await?;

    app.post("/admin/login")
        .form([("email", "member@example.com"), ("password", "password")])
        .from("/admin/login")
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_login_rejects_unknown_email(app: Application) -> laravel::Result<()> {
    app.post("/admin/login")
        .form([("email", "unknown@example.com"), ("password", "password")])
        .from("/admin/login")
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_login_rejects_wrong_password(app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "owner@example.com",
        is_admin: true,
    })
    .await?;

    app.post("/admin/login")
        .form([("email", "owner@example.com"), ("password", "wrong-password")])
        .from("/admin/login")
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_create_command_creates_an_admin_with_a_generated_password(app: Application) -> laravel::Result<()> {
    let command = app
        .command_args(["admin:create", "Anna Willis", "ANNA@EXAMPLE.COM"])
        .await;

    command
        .assert_successful()
        .assert_error_output_contains("Administrator account created");

    let password = command
        .output()
        .lines()
        .find_map(|line| line.strip_prefix("Generated password: "))
        .expect("command should print the generated password");
    let admin = User::first_where(User::email.eq("anna@example.com"))
        .await?
        .expect("command should create the administrator");

    assert!(admin.is_admin);
    assert!(password.len() >= 16);

    app.post("/admin/login")
        .form([("email", "anna@example.com"), ("password", password)])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&admin);

    let duplicate = app
        .command_args(["admin:create", "Different Name", "ANNA@EXAMPLE.COM"])
        .await;

    duplicate
        .assert_exit_code(1)
        .assert_error_output_contains("already exists");
    assert_eq!(
        User::first_where(User::email.eq("anna@example.com"))
            .await?
            .unwrap()
            .name,
        "Anna Willis"
    );

    Ok(())
}

#[laravel::test]
async fn admin_reset_password_command_sets_a_generated_password(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        is_admin: true,
    })
    .await?;
    let command = app.command_args(["admin:reset-password", "--email", &user.email]).await;

    command
        .assert_successful()
        .assert_error_output_contains("Password reset");

    let password = command
        .output()
        .lines()
        .find_map(|line| line.strip_prefix("Generated password: "))
        .expect("command should print the generated password");
    assert_eq!(password.len(), 16);

    app.post("/admin/login")
        .form([("email", user.email.as_str()), ("password", password)])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn admin_reset_password_command_accepts_short_email_option(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.command_args(["admin:reset-password", "-e", &user.email])
        .await
        .assert_successful();

    Ok(())
}

#[laravel::test]
async fn admin_reset_password_command_rejects_unknown_email(app: Application) -> laravel::Result<()> {
    app.command_args(["admin:reset-password", "--email", "unknown@example.com"])
        .await
        .assert_exit_code(1)
        .assert_error_output_contains("No user found");

    Ok(())
}

#[laravel::test]
async fn admin_reset_password_command_prompts_when_email_is_omitted(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.command("admin:reset-password")
        .expects_question("Which user's email address?", &user.email)
        .await
        .assert_successful();

    Ok(())
}
