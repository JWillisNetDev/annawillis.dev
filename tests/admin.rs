use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_the_admin_login_page(app: Application) {
    app.get("/admin").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn the_admin_login_page_is_rendered(app: Application) {
    app.get("/admin/login").await.assert_inertia().component("Admin/Login");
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
        .form([("email", "owner@example.com"), ("password", "password")])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&admin);

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_inertia()
        .component("Admin/Index");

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
