export function PeopleFrames({ label, images }: { label: string; images?: { url: string; alt: string }[] }) {
  if (images?.length) {
    return (
      <div className="people-frames" aria-hidden="true">
        {images.slice(0, 6).map((im) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={im.url} className="people-frames__frame people-frames__photo" src={im.url} alt="" loading="lazy" />
        ))}
      </div>
    )
  }
  return (
    <div className="people-frames" role="img" aria-label={label}>
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} className="people-frames__frame" />
      ))}
      <span className="placeholder-tag" aria-hidden="true">
        Segnaposto fotografia
      </span>
    </div>
  );
}
