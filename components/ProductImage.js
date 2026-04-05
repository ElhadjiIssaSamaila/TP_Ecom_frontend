export default function ProductImage({ produit, className = "h-44" }) {
  const emoji = produit.categorie === "informatique" ? "💻" 
    : produit.categorie === "video" ? "📺" : "🔌";

  if (produit.photo_url) {
    return (
      <img
        src={produit.photo_url}
        alt={produit.designation}
        className={`w-full ${className} object-contain p-2`}
        onError={e => {
          e.target.style.display = "none";
          e.target.nextSibling.style.display = "flex";
        }}
      />
    );
  }

  return (
    <div className={`w-full ${className} flex items-center justify-center text-6xl bg-gray-50`}>
      {emoji}
    </div>
  );
}