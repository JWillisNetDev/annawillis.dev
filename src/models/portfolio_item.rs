use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct PortfolioItem {
    pub id: u64,
    pub title: String,
    pub description: Option<String>,
    pub child_of: Option<u64>,
    pub date_start: Timestamp,
    pub date_end: Timestamp,
    pub order: i64,

    #[has_many(foreign_key = "child_of")]
    pub children: HasMany<PortfolioItem>,
}

#[factory(PortfolioItem)]
pub struct PortfolioItemFactory;

impl PortfolioItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<PortfolioItem> {
        let date_start = laravel::now();

        create!(PortfolioItem {
            title: fake.sentence(),
            description: Some(fake.paragraph()),
            child_of: None::<u64>,
            date_start,
            date_end: laravel::now(),
            order: fake.number(0..=100),
        })
    }
}
