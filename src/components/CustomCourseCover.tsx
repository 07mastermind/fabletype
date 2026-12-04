import cover from "../assets/my-course-cover.webp";

export function CustomCourseCover() {
  return (
    <img
      src={cover}
      alt=""
      width={1672}
      height={941}
      decoding="async"
      draggable={false}
      className="block h-full w-full select-none object-cover"
    />
  );
}
