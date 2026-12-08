use laravel::testing::prelude::*;

#[laravel::test]
async fn the_root_path_is_not_found(app: Application) {
    app.get("/").await.assert_not_found();
}
