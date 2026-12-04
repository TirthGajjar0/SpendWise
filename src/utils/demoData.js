// Realistic Indian spending patterns generated relative to the current date.
// Each item specifies monthOffset (0 = current month, -1 = last month, -2 = two months ago)
// and a preferred day of month (clamped automatically for current month / shorter months).

const DEMO_TEMPLATES = [
  // Current month (16 records)
  { monthOffset: 0, day: 1, category: 'Bills & Utilities', amount: 299, note: 'Jio 5G monthly mobile recharge' },
  { monthOffset: 0, day: 2, category: 'Groceries', amount: 640, note: 'Weekly vegetables, fruits & dairy' },
  { monthOffset: 0, day: 3, category: 'Food & Dining', amount: 85, note: 'College canteen lunch & masala chai' },
  { monthOffset: 0, day: 4, category: 'Transport', amount: 45, note: 'Auto rickshaw to railway station' },
  { monthOffset: 0, day: 5, category: 'Bills & Utilities', amount: 1180, note: 'Monthly electricity bill' },
  { monthOffset: 0, day: 6, category: 'Education', amount: 499, note: 'Udemy React & JavaScript course' },
  { monthOffset: 0, day: 7, category: 'Food & Dining', amount: 340, note: 'Swiggy dinner order during assignment' },
  { monthOffset: 0, day: 8, category: 'Transport', amount: 250, note: 'City bus pass renewal' },
  { monthOffset: 0, day: 10, category: 'Groceries', amount: 1420, note: 'D-Mart monthly pantry groceries' },
  { monthOffset: 0, day: 11, category: 'Health', amount: 260, note: 'Apollo pharmacy cold & vitamin tablets' },
  { monthOffset: 0, day: 12, category: 'Food & Dining', amount: 110, note: 'College canteen snacks with friends' },
  { monthOffset: 0, day: 14, category: 'Entertainment', amount: 380, note: 'PVR weekend movie ticket & popcorn' },
  { monthOffset: 0, day: 15, category: 'Shopping', amount: 899, note: 'Laptop sleeve & USB-C cable' },
  { monthOffset: 0, day: 17, category: 'Transport', amount: 150, note: 'Metro card top-up' },
  { monthOffset: 0, day: 19, category: 'Food & Dining', amount: 420, note: 'Zomato South Indian family dinner' },
  { monthOffset: 0, day: 21, category: 'Other', amount: 180, note: 'Project printout & spiral binding' },

  // Previous month (-1, 15 records)
  { monthOffset: -1, day: 2, category: 'Bills & Utilities', amount: 299, note: 'Jio prepaid recharge' },
  { monthOffset: -1, day: 3, category: 'Groceries', amount: 1350, note: 'Monthly rice, dal & cooking oil' },
  { monthOffset: -1, day: 5, category: 'Bills & Utilities', amount: 1320, note: 'Electricity & Wi-Fi broadband bill' },
  { monthOffset: -1, day: 7, category: 'Food & Dining', amount: 95, note: 'College canteen dosa & coffee' },
  { monthOffset: -1, day: 9, category: 'Transport', amount: 60, note: 'Shared auto fare to college' },
  { monthOffset: -1, day: 11, category: 'Shopping', amount: 1450, note: 'Running shoes on seasonal sale' },
  { monthOffset: -1, day: 13, category: 'Education', amount: 750, note: 'Computer networks reference book' },
  { monthOffset: -1, day: 15, category: 'Food & Dining', amount: 520, note: 'Zomato biryani order with roommates' },
  { monthOffset: -1, day: 17, category: 'Groceries', amount: 580, note: 'Fresh produce & milk packets' },
  { monthOffset: -1, day: 19, category: 'Health', amount: 450, note: 'Dental checkup & mouthwash' },
  { monthOffset: -1, day: 21, category: 'Entertainment', amount: 199, note: 'OTT & music monthly subscription' },
  { monthOffset: -1, day: 23, category: 'Transport', amount: 300, note: 'Bus pass & weekend cab share' },
  { monthOffset: -1, day: 25, category: 'Food & Dining', amount: 130, note: 'Canteen thali & cold drink' },
  { monthOffset: -1, day: 27, category: 'Other', amount: 250, note: 'Birthday gift contribution for friend' },
  { monthOffset: -1, day: 28, category: 'Shopping', amount: 650, note: 'Cotton t-shirts from local store' },

  // Two months ago (-2, 14 records)
  { monthOffset: -2, day: 1, category: 'Bills & Utilities', amount: 299, note: 'Mobile data plan recharge' },
  { monthOffset: -2, day: 4, category: 'Bills & Utilities', amount: 1090, note: 'Monthly electricity bill' },
  { monthOffset: -2, day: 6, category: 'Groceries', amount: 1280, note: 'Supermarket staples & snacks' },
  { monthOffset: -2, day: 8, category: 'Education', amount: 1000, note: 'NPTEL certification exam fee' },
  { monthOffset: -2, day: 10, category: 'Food & Dining', amount: 75, note: 'College canteen poha & tea' },
  { monthOffset: -2, day: 12, category: 'Transport', amount: 250, note: 'Monthly student bus pass' },
  { monthOffset: -2, day: 14, category: 'Food & Dining', amount: 390, note: 'Swiggy pizza & garlic bread' },
  { monthOffset: -2, day: 16, category: 'Health', amount: 320, note: 'Pharmacy pain relief & band-aids' },
  { monthOffset: -2, day: 18, category: 'Shopping', amount: 1120, note: 'Backpack for college laptop' },
  { monthOffset: -2, day: 20, category: 'Entertainment', amount: 440, note: 'Multiplex tickets with friends' },
  { monthOffset: -2, day: 22, category: 'Groceries', amount: 490, note: 'Fruits, paneer & curd' },
  { monthOffset: -2, day: 24, category: 'Transport', amount: 80, note: 'Auto fare during evening rain' },
  { monthOffset: -2, day: 26, category: 'Food & Dining', amount: 260, note: 'Cafe coffee & sandwich' },
  { monthOffset: -2, day: 28, category: 'Other', amount: 220, note: 'Lab record notebooks & stationery' },
];

function formatDemoDate(baseDate, monthOffset, preferredDay) {
  const targetMonthStart = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1);
  const year = targetMonthStart.getFullYear();
  const monthIndex = targetMonthStart.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  // For the current month, keep demo dates on or before today's date so transactions look natural.
  const maxAllowedDay =
    monthOffset === 0 ? Math.min(baseDate.getDate(), daysInMonth) : daysInMonth;

  // Map preferred day proportionally into [1..maxAllowedDay] when today is early in the month.
  let day = preferredDay;
  if (monthOffset === 0 && baseDate.getDate() < 21) {
    day = Math.max(1, Math.round((preferredDay / 21) * maxAllowedDay));
  } else {
    day = Math.min(preferredDay, maxAllowedDay);
  }

  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function generateDemoExpenses(referenceDate = new Date()) {
  return DEMO_TEMPLATES.map((template, index) => ({
    id: `demo-expense-${index + 1}`,
    amount: template.amount,
    category: template.category,
    date: formatDemoDate(referenceDate, template.monthOffset, template.day),
    note: template.note,
    isDemo: true,
  }));
}

export function hasDemoExpenses(expenses) {
  return Array.isArray(expenses) && expenses.some((expense) => expense.isDemo);
}
