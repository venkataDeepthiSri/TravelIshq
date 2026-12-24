function PageHero({ eyebrow, title, description, image, alt }) {
  return (
    <section className="page-hero">
      <img src={image} alt={alt} />
      <div className="page-hero__copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}

export default PageHero;
