
const HB_KEYS = {
  menu: 'hb_menu_v12',
  ratings: 'hb_ratings_v4',
  feedback: 'hb_feedback_v3',
  polls: 'hb_polls_v3',
  votes: 'hb_votes_v3',
  session: 'hb_session_v1'
};

const HB_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HB_MEALS = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
const HB_FEEDBACK_STATUSES = ['Pending', 'Reviewed', 'Resolved'];

const HB_MEAL_TIMES = {
  Breakfast: { label: '7:00 AM - 9:30 AM' },
  Lunch: { label: '12:00 PM - 2:15 PM' },
  Snacks: { label: '5:00 PM - 6:30 PM' },
  Dinner: { label: '7:00 PM - 9:15 PM' }
};

const HB_ADMINS = [
  { username: 'admin', password: 'password123', name: 'Mess Admin' }
];

const HB_SEED_MENU = [
  { id: 'mon_b1', day: 'Monday', meal: 'Breakfast', name: 'Dal Puri (4 pcs) + Ghugni', desc: '', type: 'Veg', special: false, image: 'images/dal-puri-ghugni.jpg' },
  { id: 'mon_l1', day: 'Monday', meal: 'Lunch', name: 'Rajma + Boondi Raita', desc: '', type: 'Veg', special: false, image: 'images/rajma.jpg' },
  { id: 'mon_l2', day: 'Monday', meal: 'Lunch', name: 'Sarso Fish Curry', desc: '', type: 'Non-Veg', special: false, image: 'images/sarso-fish-curry.jpg' },
  { id: 'mon_s1', day: 'Monday', meal: 'Snacks', name: 'Vada Pav (1 pc)', desc: '', type: 'Veg', special: false, image: 'images/vada-pav.jpg' },
  { id: 'mon_d1', day: 'Monday', meal: 'Dinner', name: 'Veg Manchurian (3 pcs)', desc: '', type: 'Veg', special: false, image: 'images/veg-manchurian.jpg' },
  { id: 'mon_d2', day: 'Monday', meal: 'Dinner', name: 'Rice Kheer', desc: '', type: 'Dessert', special: false, image: 'images/rice-kheer.jpg' },

  { id: 'tue_b1', day: 'Tuesday', meal: 'Breakfast', name: 'Uttapam (2 pcs)', desc: '', type: 'Veg', special: false, image: 'images/uttapam.jpg' },
  { id: 'tue_l1', day: 'Tuesday', meal: 'Lunch', name: 'Matar Paneer', desc: '', type: 'Veg', special: true, image: 'images/matar-paneer.jpg' },
  { id: 'tue_s1', day: 'Tuesday', meal: 'Snacks', name: 'Kachori', desc: '', type: 'Veg', special: false, image: 'images/kachori.jpg' },
  { id: 'tue_d1', day: 'Tuesday', meal: 'Dinner', name: 'Chana Masala', desc: '', type: 'Veg', special: false, image: 'images/chana-masala.jpg' },
  { id: 'tue_d2', day: 'Tuesday', meal: 'Dinner', name: 'Fruit Custard', desc: '', type: 'Dessert', special: false, image: 'images/fruit-custard.jpg' },

  { id: 'wed_b1', day: 'Wednesday', meal: 'Breakfast', name: 'Methi Partha (2 pcs)', desc: '', type: 'Veg', special: false, image: 'images/methi-paratha.jpg' },
  { id: 'wed_l1', day: 'Wednesday', meal: 'Lunch', name: 'Aloo with Green Peas & Tomato Curry + Curd', desc: '', type: 'Veg', special: false, image: 'images/aloo-peas.jpg' },
  { id: 'wed_l2', day: 'Wednesday', meal: 'Lunch', name: 'Egg Curry (2 pcs)', desc: '', type: 'Non-Veg', special: false, image: 'images/egg-curry.jpg' },
  { id: 'wed_s1', day: 'Wednesday', meal: 'Snacks', name: 'Veg Pakoda', desc: '', type: 'Veg', special: false, image: 'images/veg-pakoda.jpg' },
  { id: 'wed_d1', day: 'Wednesday', meal: 'Dinner', name: 'Paneer Do Pyaza', desc: '', type: 'Veg', special: true, image: 'images/paneer-do-pyaza.jpg' },
  { id: 'wed_d2', day: 'Wednesday', meal: 'Dinner', name: 'Kadai Chicken (3 pcs)', desc: '', type: 'Non-Veg', special: true, image: 'images/kadai-chicken.jpg' },

  { id: 'thu_b1', day: 'Thursday', meal: 'Breakfast', name: 'Chhole Bhature (2 pcs)', desc: '', type: 'Veg', special: false, image: 'images/chhole-bhature.jpg' },
  { id: 'thu_l1', day: 'Thursday', meal: 'Lunch', name: 'Pumkin Chana + Buttermilk', desc: '', type: 'Veg', special: false, image: 'images/pumpkin-chana.jpg' },
  { id: 'thu_s1', day: 'Thursday', meal: 'Snacks', name: 'Dahi Vada (1 pc)', desc: '', type: 'Veg', special: false, image: 'images/dahi-vada.jpg' },
  { id: 'thu_d1', day: 'Thursday', meal: 'Dinner', name: 'Aloo Soyabean', desc: '', type: 'Veg', special: false, image: 'images/aloo-soyabean.png' },

  { id: 'fri_b1', day: 'Friday', meal: 'Breakfast', name: 'Idli Sambhar (4 pcs) + Chutney', desc: '', type: 'Veg', special: false, image: 'images/idli-sambhar.jpg' },
  { id: 'fri_l1', day: 'Friday', meal: 'Lunch', name: 'Aloo Cabbage Peas + Curd', desc: '', type: 'Veg', special: false, image: 'images/aloo-cabbage-peas.jpg' },
  { id: 'fri_l2', day: 'Friday', meal: 'Lunch', name: 'Fish Curry (1 pc)', desc: '', type: 'Non-Veg', special: false, image: 'images/fish-curry.jpg' },
  { id: 'fri_s1', day: 'Friday', meal: 'Snacks', name: 'Papdi Chat', desc: '', type: 'Veg', special: false, image: 'images/papdi-chat.jpg' },
  { id: 'fri_d1', day: 'Friday', meal: 'Dinner', name: 'Kadhai Paneer', desc: '', type: 'Veg', special: true, image: 'images/kadhai-paneer.jpg' },
  { id: 'fri_d2', day: 'Friday', meal: 'Dinner', name: 'Chicken Curry', desc: '', type: 'Non-Veg', special: true, image: 'images/chicken-curry.jpg' },

  { id: 'sat_b1', day: 'Saturday', meal: 'Breakfast', name: 'Masala Dosa (1 pc)', desc: '', type: 'Veg', special: false, image: 'images/masala-dosa.jpg' },
  { id: 'sat_l1', day: 'Saturday', meal: 'Lunch', name: 'Kadhi Pakoda + Litchi Juice', desc: '', type: 'Veg', special: false, image: 'images/kadhi-pakora.jpg' },
  { id: 'sat_s1', day: 'Saturday', meal: 'Snacks', name: 'Samosa (2 pcs)', desc: '', type: 'Veg', special: false, image: 'images/samosa-plate.jpg' },
  { id: 'sat_d1', day: 'Saturday', meal: 'Dinner', name: 'Jeera Rice + Dal Makni', desc: '', type: 'Veg', special: false, image: 'images/jeera-rice.jpg' },

  { id: 'sun_b1', day: 'Sunday', meal: 'Breakfast', name: 'Aloo Paratha (2 pcs) + Pickle / Chutney', desc: '', type: 'Veg', special: false, image: 'images/aloo-paratha.jpg' },
  { id: 'sun_l1', day: 'Sunday', meal: 'Lunch', name: 'Veg Biryani + Paneer Butter Masala + Veg Raita', desc: '', type: 'Veg', special: true, image: 'images/veg-biryani.jpg' },
  { id: 'sun_l2', day: 'Sunday', meal: 'Lunch', name: 'Chicken Biryani + Veg Raita', desc: '', type: 'Non-Veg', special: true, image: 'images/chicken-biryani.jpg' },
  { id: 'sun_s1', day: 'Sunday', meal: 'Snacks', name: 'Biscuit / Namkin', desc: '', type: 'Veg', special: false, image: 'images/namkeen.jpg' },
  { id: 'sun_d1', day: 'Sunday', meal: 'Dinner', name: 'Mix Veg + Fryms', desc: '', type: 'Veg', special: false, image: 'images/mix-veg.jpg' },
  { id: 'sun_d2', day: 'Sunday', meal: 'Dinner', name: 'Egg Curry (2 pcs)', desc: '', type: 'Non-Veg', special: false, image: 'images/egg-curry.jpg' }
];

const HB_SEED_RATINGS = {
  sun_l2: [5, 5, 4, 5, 5],
  sun_l1: [5, 4, 5, 5],
  sat_b1: [5, 4, 4, 5],
  thu_b1: [4, 5, 4, 5],
  wed_d2: [4, 5, 4],
  fri_d1: [4, 5, 4],
  mon_d2: [5, 4, 5],
  mon_s1: [4, 4, 3],
  sat_s1: [4, 4, 4],
  tue_l1: [4, 3, 4],
  wed_d1: [4, 4, 3],
  thu_l1: [2, 2, 3],
  sun_s1: [2, 1, 2],
  sat_l1: [3, 2, 3],
  fri_s1: [4, 4, 5]
};

const HB_SEED_POLLS = [
  {
    id: 'poll_sunday_special',
    question: 'What should be the Sunday special dinner this week?',
    active: true,
    createdAt: '2026-12-24',
    options: [
      { id: 'opt1', label: 'Chicken Dum Biryani (Non-Veg)', votes: 18 },
      { id: 'opt2', label: 'Butter Chicken & Butter Naan (Non-Veg)', votes: 12 },
      { id: 'opt3', label: 'Kadhai Paneer & Butter Naan (Veg)', votes: 14 },
      { id: 'opt4', label: 'Pav Bhaji & Pulao (Veg)', votes: 9 }
    ]
  }
];

const HB_SEED_FEEDBACK = [];

function hbRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function hbWrite(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function hbInitData() {
  if (!localStorage.getItem(HB_KEYS.menu)) hbWrite(HB_KEYS.menu, HB_SEED_MENU);
  if (!localStorage.getItem(HB_KEYS.ratings)) hbWrite(HB_KEYS.ratings, HB_SEED_RATINGS);
  if (!localStorage.getItem(HB_KEYS.feedback)) hbWrite(HB_KEYS.feedback, HB_SEED_FEEDBACK);
  if (!localStorage.getItem(HB_KEYS.polls)) hbWrite(HB_KEYS.polls, HB_SEED_POLLS);
  if (!localStorage.getItem(HB_KEYS.votes)) hbWrite(HB_KEYS.votes, {});
}

function hbGetTodayName() {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return names[new Date().getDay()];
}

function hbGetTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function hbGetRatingStats(dishId, ratingsMap) {
  const list = ratingsMap[dishId] || [];
  if (!list.length) return { avg: 0, count: 0 };
  const sum = list.reduce((acc, n) => acc + n, 0);
  return { avg: sum / list.length, count: list.length };
}

function hbEscape(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : String(text);
  return div.innerHTML;
}

function hbGetSession() {
  return hbRead(HB_KEYS.session, null);
}

function hbSetSession(session) {
  if (session) {
    hbWrite(HB_KEYS.session, session);
  } else {
    localStorage.removeItem(HB_KEYS.session);
  }
}

function hbGetPopularDish(menu, ratingsMap) {
  let best = null;
  menu.forEach((dish) => {
    const stats = hbGetRatingStats(dish.id, ratingsMap);
    if (stats.count === 0) return;
    if (!best || stats.avg > best.avg || (stats.avg === best.avg && stats.count > best.count)) {
      best = { dish: dish, avg: stats.avg, count: stats.count };
    }
  });
  return best;
}

hbInitData();
