import type { Item } from "@/lib/types";
import Avatar from "./Avatar";

export default function ItemCard({ item, children }: { item: Item; children?: React.ReactNode }) {
  return (
    <article className="card">
      <div className="item-row">
        {item.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="thumb" src={item.photo_url} alt={item.title} />
        ) : (
          <div className="thumb thumb-empty" aria-hidden>{item.category.slice(0, 1)}</div>
        )}
        <div>
          <h3>{item.title}</h3>
          <p className="meta">
            <span className="tag">{item.category}</span>
            {item.brand && <span className="tag">{item.brand}</span>}
            {item.color && <span className="tag">{item.color}</span>}
            {item.status === "returned" && <span className="tag tag-done">Returned</span>}
          </p>
          {item.description && <p className="desc">{item.description}</p>}
          <p className="meta">Found at {item.location} on {item.found_on}</p>
          <p className="meta">Now with: {item.kept_at}</p>
          {item.profiles && (
            <p className="meta who"><Avatar p={item.profiles} size={20} /> Posted by @{item.profiles.username}</p>
          )}
        </div>
      </div>
      {children}
    </article>
  );
}
