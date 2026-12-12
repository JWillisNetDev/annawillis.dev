use laravel::{
    model::{Faker, IntoCreate, create, factory, model},
    time::{Timestamp, ToSpan},
};

#[model]
pub struct Post {
    pub id: i64,
    pub title: String,
    pub blurb: String,
    pub content: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Post)]
pub struct PostFactory;

impl PostFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Post> {
        let created_at = fake.past(30.days());

        create!(Post {
            title: fake.unique().word(),
            blurb: fake.paragraph(),
            content: fake.paragraphs(3),
            created_at: created_at,
            updated_at: created_at,
        })
    }
}
