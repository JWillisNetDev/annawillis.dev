use laravel::testing::prelude::*;

#[laravel::test]
async fn the_homepage_is_rendered(app: Application) {
    app.get("/")
        .await
        .assert_inertia()
        .component("Welcome")
        .equals("authenticated", false);
}
