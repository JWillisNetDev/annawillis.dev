use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("portfolio_items", |table| {
            table.id();
            table.string("title");
            table.text("description").nullable();
            table.foreign_id("child_of")
                .nullable()
                .references("portfolio_items")
                .null_on_delete();
            table.timestamp("date_start");
            table.timestamp("date_end");
            table.integer("order");
        })
        .await
}
