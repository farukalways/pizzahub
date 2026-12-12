interface Props {
  name?: string;
  image?: string | null;
  className?: string;
}

export default function UserAvatar({
  name,
  image,
  className = "h-10 w-10",
}: Props) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name ?? "Profile"}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-[#FFF1F2] font-bold text-[#E63946] dark:bg-[#2A1518] dark:text-[#FF6B75]`}
    >
      {name?.charAt(0).toUpperCase() ?? "?"}
    </span>
  );
}
