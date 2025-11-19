
const offersList = [
  {
    id: 1,
    title: "Math Tutoring Service",
    name: "James Olaivar",
    description:
      "Offering one-on-one help with calculus concepts and problem-solving.",
    credits: 3,
    avatar:
      "https://i.pinimg.com/1200x/7e/ef/a8/7eefa82b619246e1a143b53665053c82.jpg",
  },
  {
    id: 2,
    title: "Website Debugging Service",
    name: "Jan Mark Torres",
    description:
      "Helping fix HTML/CSS/JS bugs for projects and small websites.",
    credits: 2,
    avatar:
      "https://i.pinimg.com/736x/73/ad/4d/73ad4db69669f0fc6dd5619654b19ef1.jpg",
  },
  {
    id: 3,
    title: "Python Programming Help",
    name: "Arabela Colaste",
    description:
      "Assistance with Python basics, data structures, and homework.",
    credits: 4,
    avatar:
      "https://i.pinimg.com/736x/dd/d4/8f/ddd48f1b5d91bb92553439ba28ebbecc.jpg",
  },
  {
    id: 4,
    title: "Graphic Design Service",
    name: "Von Lagumbay",
    description:
      "Providing design feedback and consultation for portfolios or projects.",
    credits: 2,
    avatar: "https://i.pravatar.cc/200?img=15",
  },
];

// Optional: shuffle the offers
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export const offers = shuffleArray(offersList);
