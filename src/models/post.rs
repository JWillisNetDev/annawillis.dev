use laravel::{
    model::{Faker, IntoCreate, create, factory, model},
    time::{Timestamp, ToSpan},
};
use nanoid::nanoid;

#[model]
pub struct Post {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub blurb: String,
    pub content: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Post {
    pub fn slug_base(title: &str) -> String {
        let mut slug = String::new();
        let mut separated = false;

        for character in title.chars().take(Self::MAX_SLUG_LENGTH) {
            if character.is_ascii_alphanumeric() {
                if separated && !slug.is_empty() {
                    slug.push('-');
                }
                slug.push(character.to_ascii_lowercase());
                separated = false;
            } else {
                separated = true;
            }
        }

        slug
    }

    pub fn slugify(title: &str) -> String {
        let slug = Self::slug_base(title);
        let suffix = nanoid!(16, &nanoid::alphabet::SAFE);

        if slug.is_empty() {
            suffix
        } else {
            format!("{slug}-{suffix}")
        }
    }

    pub const MAX_SLUG_LENGTH: usize = 64;
}

#[cfg(test)]
mod tests {
    use super::Post;

    #[test]
    fn slugify_appends_a_16_character_nanoid() {
        let slug = Post::slugify("This title is deliberately longer than sixty four characters");
        let (title, suffix) = slug.rsplit_once('-').expect("slug should contain a separator");

        assert!(title.len() <= 64);
        assert_eq!(suffix.len(), 16);
        assert!(suffix.chars().all(|character| character.is_ascii_alphanumeric()));
    }
}

#[factory(Post)]
pub struct PostFactory;

impl PostFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Post> {
        let created_at = fake.past(30.days());
        let title = fake.words(5);
        let slug = Post::slugify(&title);

        create!(Post {
            title,
            slug,
            blurb: fake.paragraph(),
            content: fake.paragraphs(3),
            created_at: created_at,
            updated_at: created_at,
        })
    }
}
