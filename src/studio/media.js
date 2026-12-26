// STAND-INS: free-licence stock, loaded from Unsplash and Pexels. Replace the dish photos with
// the restaurant's own before launch, because these show other kitchens' food.
const unsplash = (id) => ({
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`,
  srcSet: [600, 900, 1200, 1800].map((w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80 ${w}w`).join(', '),
});

export const photos = {
  'salmon-flame': { ...unsplash('1635526910429-051cf1ed127e'), alt: 'Salmon rolls on a wooden board' },
  'midnight-dragon': { ...unsplash('1617196034183-421b4917c92d'), alt: 'Glazed rolls on black glass, one lifted with chopsticks' },
  'spicy-tuna': { ...unsplash('1617196035154-1e7e6e28b0db'), alt: 'Sesame rolls with a spicy topping, one lifted with chopsticks' },
  'mr-sushi-set': { ...unsplash('1590987337605-84f3ed4dc29f'), alt: 'A mixed platter of rolls and nigiri' },
  nigiri: { ...unsplash('1562158074-d49fbeffcc91'), alt: 'Two pieces of salmon nigiri' },
};

// Koi filmed from above by Orhan Pergel (Pexels 33570482): portrait, 6 seconds, 50 frames a second.
const koi = (file) => `https://videos.pexels.com/video-files/33570482/${file}_50fps.mp4`;
export const KOI = {
  still: 'https://images.pexels.com/videos/33570482/pexels-photo-33570482.jpeg?auto=compress&cs=tinysrgb&w=900',
  large: koi('14272178_1080_1920'), small: koi('14272176_720_1280') };
