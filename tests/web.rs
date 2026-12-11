use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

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
