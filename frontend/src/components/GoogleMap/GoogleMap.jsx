function GoogleMap({ place }) {
  const query = encodeURIComponent(`${place.name}, ${place.location}`);
  const mapUrl = `https://www.google.com/maps?q=${query}&output=embed`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <div className="google-map">
      <iframe
        src={mapUrl}
        title={`Map showing ${place.name}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a href={externalUrl} target="_blank" rel="noreferrer">
        Open {place.name} in Google Maps <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

export default GoogleMap;
