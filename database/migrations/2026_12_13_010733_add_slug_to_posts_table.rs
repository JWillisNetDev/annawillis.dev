use laravel::db::AnyTransaction;
use laravel::db;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    db::table("posts").truncate().await?;

    tx.schema()
        .alter("posts", |table| {
            table.string("slug").length(128).unique();
        })
        .await
}
