
import "./HeroSection.css";

const featuredStories = [
  {
    category: "POLITICS",
    title: "Kenya's Political Landscape: Key Developments to Watch",
    summary:
      "A closer look at the major political conversations and decisions shaping the country's future.",
    image:
      "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=85",
    alt: "Government buildings and national flags",
    author: "GROUP 13 NEWSROOM",
    date: "December 8, 2026",
  },
  {
    category: "BUSINESS",
    title: "Understanding Kenya's Changing Business Landscape",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=85",
    alt: "Modern city buildings",
  },
  {
    category: "TECHNOLOGY",
    title: "Technology and the Next Generation",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=85",
    alt: "Person working with digital technology",
  },
];

function HeroSection() {
  const mainStory = featuredStories[0];
  const sideStories = featuredStories.slice(1);

  return (
    <section className="hero-section container">
      <div className="section-heading">
        <div>
          <span className="section-kicker">THE LATEST</span>
          <h2>Top Stories</h2>
        </div>
        <span className="section-heading-line" />
      </div>

      <div className="hero-grid">
        <article className="hero-main-story">
          <a href="/article/political-landscape" className="hero-image-link">
            <img
              src={mainStory.image}
              alt={mainStory.alt}
              className="hero-main-image"
            />
          </a>

          <div className="hero-main-content">
            <span className="story-category">{mainStory.category}</span>

            <h1>
              <a href="/article/political-landscape">
                {mainStory.title}
              </a>
            </h1>

            <p className="hero-summary">{mainStory.summary}</p>

            <div className="story-meta">
              <span>{mainStory.author}</span>
              <span>{mainStory.date}</span>
            </div>

            <a href="/article/political-landscape" className="read-story-link">
              Read Full Story <span aria-hidden="true">→</span>
            </a>
          </div>
        </article>

        <div className="hero-side-stories">
          {sideStories.map((story, index) => (
            <article className="hero-side-story" key={story.category}>
              <a
                href={index === 0 ? "/article/business-environment" : "/article/technology"}
                className="hero-side-image-link"
              >
                <img
                  src={story.image}
                  alt={story.alt}
                  className="hero-side-image"
                />
              </a>

              <div className="hero-side-content">
                <span className="story-category">{story.category}</span>
                <h3>
                  <a
                    href={index === 0 ? "/article/business-environment" : "/article/technology"}
                  >
                    {story.title}
                  </a>
                </h3>
                <a
                  href={index === 0 ? "/article/business-environment" : "/article/technology"}
                  className="side-read-link"
                >
                  Read story →
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
