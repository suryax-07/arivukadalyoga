export const gallery = Array.from({ length: 16 }, (_, index) => {
  const number = index + 1;
  return {
    src: `/images/gallery/i${number}.jpeg`,
    alt: `Yoga practice at Arivukkadal Yoga, photo ${number}`,
  };
});
