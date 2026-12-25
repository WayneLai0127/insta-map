// Invented accounts and places. Instagram handles cannot contain hyphens, so
// these names can never match a real account.

export type DemoAccount = {
  id: number;
  name: string;
  introduction: string;
};

export type DemoPost = {
  id: number;
  instagramId: DemoAccount["id"];
  locationName: string;
  lat: number;
  lng: number;
  review: string;
  stars: number;
  contactInfo: string;
  openingHours: string;
  createdAt: string;
};

export const demoAccounts: DemoAccount[] = [
  {
    id: 1,
    name: "demo-noodle-diary",
    introduction: "One bowl a day. Broth first, everything else second.",
  },
  {
    id: 2,
    name: "demo-slow-coffee",
    introduction: "Quiet cafes, long afternoons and too many pour-overs.",
  },
  {
    id: 3,
    name: "demo-night-snacks",
    introduction: "Whatever is still open after ten.",
  },
  {
    id: 4,
    name: "demo-sweet-tooth",
    introduction: "Cakes, shaved ice and the occasional regret.",
  },
];

export const demoPosts: DemoPost[] = [
  {
    id: 1,
    instagramId: 1,
    locationName: "Quillfeather Noodle House",
    lat: 24.137,
    lng: 120.686,
    review:
      "Clear beef broth that tastes like it took all night. Ask for the thicker noodles.",
    stars: 5,
    contactInfo: "0000000001",
    openingHours: "11:00-20:00",
    createdAt: "2026-01-04T04:00:00.000Z",
  },
  {
    id: 2,
    instagramId: 1,
    locationName: "Bramblewick Dumpling Counter",
    lat: 24.146,
    lng: 120.671,
    review:
      "Six seats and one steamer. The pork and chive ones sell out by one o'clock.",
    stars: 4,
    contactInfo: "0000000002",
    openingHours: "10:30-14:00",
    createdAt: "2026-01-11T04:00:00.000Z",
  },
  {
    id: 3,
    instagramId: 1,
    locationName: "Old Lanternfish Ramen",
    lat: 24.163,
    lng: 120.647,
    review: "Rich and salty. Good on a cold day, heavy on a warm one.",
    stars: 3,
    contactInfo: "0000000003",
    openingHours: "17:00-22:00",
    createdAt: "2026-01-18T10:00:00.000Z",
  },
  {
    id: 4,
    instagramId: 2,
    locationName: "Moth & Marigold Coffee",
    lat: 24.151,
    lng: 120.664,
    review:
      "Window seats, no music, and a washed Ethiopian worth crossing town for.",
    stars: 5,
    contactInfo: "0000000004",
    openingHours: "09:00-18:00",
    createdAt: "2026-02-01T02:00:00.000Z",
  },
  {
    id: 5,
    instagramId: 2,
    locationName: "Third Teacup Roasters",
    lat: 24.129,
    lng: 120.658,
    review: "Lovely beans, slow service. Bring a book.",
    stars: 4,
    contactInfo: "0000000005",
    openingHours: "08:00-17:00",
    createdAt: "2026-02-08T02:00:00.000Z",
  },
  {
    id: 6,
    instagramId: 2,
    locationName: "Paperboat Espresso Stand",
    lat: 24.178,
    lng: 120.69,
    review: "Fine flat white, nowhere to sit.",
    stars: 3,
    contactInfo: "0000000006",
    openingHours: "07:30-15:00",
    createdAt: "2026-02-15T02:00:00.000Z",
  },
  {
    id: 7,
    instagramId: 3,
    locationName: "Midnight Otter Grill",
    lat: 24.182,
    lng: 120.646,
    review:
      "Charcoal skewers until two in the morning. The king oyster mushroom beats the meat.",
    stars: 5,
    contactInfo: "0000000007",
    openingHours: "18:00-02:00",
    createdAt: "2026-03-01T14:00:00.000Z",
  },
  {
    id: 8,
    instagramId: 3,
    locationName: "Copper Kettle Congee",
    lat: 24.119,
    lng: 120.675,
    review: "Plain congee, good pickles, no small talk. Perfect at 1am.",
    stars: 4,
    contactInfo: "0000000008",
    openingHours: "21:00-05:00",
    createdAt: "2026-03-08T14:00:00.000Z",
  },
  {
    id: 9,
    instagramId: 3,
    locationName: "Wandering Gourd Fried Chicken",
    lat: 24.156,
    lng: 120.7,
    review: "Crisp outside, dry inside. The basil is the best part.",
    stars: 2,
    contactInfo: "0000000009",
    openingHours: "16:00-00:00",
    createdAt: "2026-03-15T14:00:00.000Z",
  },
  {
    id: 10,
    instagramId: 4,
    locationName: "Snowmelt Shaved Ice Parlour",
    lat: 24.141,
    lng: 120.679,
    review:
      "Mango with condensed milk, piled far too high. Share it or suffer.",
    stars: 5,
    contactInfo: "0000000010",
    openingHours: "12:00-21:00",
    createdAt: "2026-04-05T06:00:00.000Z",
  },
  {
    id: 11,
    instagramId: 4,
    locationName: "Little Thimble Patisserie",
    lat: 24.168,
    lng: 120.663,
    review: "Beautiful lemon tart. Everything else is mostly beautiful.",
    stars: 4,
    contactInfo: "0000000011",
    openingHours: "11:00-19:00",
    createdAt: "2026-04-12T06:00:00.000Z",
  },
  {
    id: 12,
    instagramId: 4,
    locationName: "Juniper Pocket Bakery",
    lat: 24.112,
    lng: 120.692,
    review: "Too sweet even for me, and I ordered two.",
    stars: 1,
    contactInfo: "0000000012",
    openingHours: "08:00-16:00",
    createdAt: "2026-04-19T06:00:00.000Z",
  },
];
