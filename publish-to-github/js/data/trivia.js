(function (Tudi) {
  'use strict';

  // Edit these lists to add questions. `answer` is the index into `choices`.
  // The game shuffles the choices every time, so the answer can sit anywhere.
  // Tudi red is #8E1838 (sampled from the Tudi logo).
  Tudi.triviaBanks = {
    kids: [
      { q: 'How does Santa get into the house?', choices: ['Down the chimney', 'Through the TV', 'Under the rug', 'Up the drain'], answer: 0 },
      { q: 'What color is Rudolph’s nose?', choices: ['Red', 'Blue', 'Green', 'Purple'], answer: 0 },
      { q: 'What does a thermostat show?', choices: ['The temperature', 'The time', 'The weather in Paris', 'Your height'], answer: 0 },
      { q: 'What do you wear on your hands in the snow?', choices: ['Mittens', 'Sandals', 'Sunglasses', 'Flippers'], answer: 0 },
      { q: 'What happens to a snowman when it gets warm?', choices: ['He melts', 'He grows', 'He sings', 'He flies'], answer: 0 },
      { q: 'What does an air conditioner make?', choices: ['Cool air', 'Pancakes', 'Music', 'Snow cones'], answer: 0 },
      { q: 'What does a heater make?', choices: ['Warm air', 'Ice cubes', 'Rainbows', 'Bubbles'], answer: 0 },
      { q: 'Which one is a tool an air conditioning tech uses?', choices: ['A wrench', 'A crayon', 'A spoon', 'A mitten'], answer: 0 },
      { q: 'Which month is Christmas in?', choices: ['December', 'July', 'April', 'September'], answer: 0 },
      { q: 'What do ducts carry through a building?', choices: ['Air', 'Pizza', 'Puppies', 'Socks'], answer: 0 },
      { q: 'Which is the coldest?', choices: ['An ice cube', 'A hot cocoa', 'A warm blanket', 'A campfire'], answer: 0 },
      { q: 'Pittsburgh and Tampa are Tudi…', choices: ['Offices', 'Planets', 'Songs', 'Toys'], answer: 0 },
      { q: 'What do we put on top of a Christmas tree?', choices: ['A star or angel', 'A pizza', 'A boot', 'A fan'], answer: 0 },
      { q: 'What color is the Tudi logo?', choices: ['Deep red', 'Bright green', 'Orange', 'Pink'], answer: 0 },
      { q: 'How many legs does a snowman have?', choices: ['None', 'Two', 'Four', 'Six'], answer: 0 },
      { q: 'What do you hang by the fireplace for Santa to fill?', choices: ['A stocking', 'A bucket', 'A hat', 'A pillow'], answer: 0 },
      { q: 'What do elves make in Santa’s workshop?', choices: ['Toys', 'Cars', 'Pizza', 'Furniture'], answer: 0 },
      { q: 'Which animal does NOT live at the North Pole?', choices: ['A penguin', 'A polar bear', 'A reindeer', 'An Arctic fox'], answer: 0 },
      { q: 'What is a snowman’s nose usually made of?', choices: ['A carrot', 'A banana', 'A pencil', 'A pickle'], answer: 0 },
      { q: 'What color is Santa’s suit?', choices: ['Red', 'Purple', 'Pink', 'Black'], answer: 0 },
      { q: 'Which of these keeps a house warm in winter?', choices: ['A heater', 'A fan', 'An ice maker', 'A sprinkler'], answer: 0 },
      { q: 'What do we call frozen water that falls from the sky?', choices: ['Snow', 'Sand', 'Leaves', 'Glitter'], answer: 0 },
      { q: 'What do you call a person who fixes heaters and air conditioners?', choices: ['An HVAC technician', 'A baker', 'A pilot', 'A farmer'], answer: 0 },
      { q: 'How many reindeer pull Santa’s sleigh, not counting Rudolph?', choices: ['Eight', 'Two', 'Five', 'Twelve'], answer: 0 }
    ],
    grade: [
      { q: 'What does HVAC stand for?', choices: ['Heating, Ventilation and Air Conditioning', 'Hot Vents And Coolers', 'Heat Valve And Compressor', 'High Voltage Air Control'], answer: 0 },
      { q: 'Hot air…', choices: ['Rises', 'Sinks', 'Disappears', 'Turns to snow'], answer: 0 },
      { q: 'At what temperature (°F) does water freeze?', choices: ['32', '0', '100', '72'], answer: 0 },
      { q: 'How many sides does a snowflake have?', choices: ['6', '4', '8', '10'], answer: 0 },
      { q: 'Which reindeer was NOT in the original eight?', choices: ['Rudolph', 'Dasher', 'Vixen', 'Comet'], answer: 0 },
      { q: 'What does a furnace or AC filter catch?', choices: ['Dust and dirt', 'Rain', 'Sound', 'Light'], answer: 0 },
      { q: 'Tampa is in which state?', choices: ['Florida', 'Texas', 'Georgia', 'Ohio'], answer: 0 },
      { q: 'Pittsburgh is called the…', choices: ['Steel City', 'Windy City', 'Big Apple', 'Sunshine City'], answer: 0 },
      { q: 'Which football team plays in Tampa?', choices: ['Buccaneers', 'Steelers', 'Packers', 'Eagles'], answer: 0 },
      { q: 'What do you get on the first day of Christmas in the song?', choices: ['A partridge in a pear tree', 'Two turtle doves', 'Five gold rings', 'A drummer'], answer: 0 },
      { q: 'If the setpoint is 72° and the room is 80°, the room is…', choices: ['Too warm', 'Too cold', 'Just right', 'Frozen'], answer: 0 },
      { q: 'Which country started the Christmas tree tradition?', choices: ['Germany', 'Brazil', 'Japan', 'Australia'], answer: 0 },
      { q: 'What part of an AC unit blows air over the coil?', choices: ['The fan', 'The thermostat', 'The filter door', 'The pipe cap'], answer: 0 },
      { q: 'When was Tudi Tampa founded?', choices: ['2007', '1987', '1999', '2015'], answer: 0 },
      { q: 'What does the “V” in HVAC stand for?', choices: ['Ventilation', 'Voltage', 'Valve', 'Vacuum'], answer: 0 },
      { q: 'What is the boiling point of water in °F?', choices: ['212', '100', '150', '32'], answer: 0 },
      { q: 'Cold air tends to…', choices: ['Sink', 'Rise', 'Glow', 'Float away'], answer: 0 },
      { q: 'What is the name of the Grinch’s dog?', choices: ['Max', 'Rex', 'Buddy', 'Spot'], answer: 0 },
      { q: 'Which part of an air conditioner sits outside and has a big fan?', choices: ['The condenser', 'The filter', 'The thermostat', 'The drain pan'], answer: 0 },
      { q: 'Who wrote “A Christmas Carol”?', choices: ['Charles Dickens', 'Dr. Seuss', 'Mark Twain', 'Roald Dahl'], answer: 0 },
      { q: 'In which city is the movie “Home Alone” set?', choices: ['Chicago', 'Miami', 'Seattle', 'Denver'], answer: 0 },
      { q: 'What does the “A” and “C” in HVAC stand for together?', choices: ['Air Conditioning', 'Air Control', 'Auto Cooling', 'Active Circulation'], answer: 0 },
      { q: 'Which reindeer is known for its glowing red nose?', choices: ['Rudolph', 'Comet', 'Blitzen', 'Cupid'], answer: 0 }
    ],
    adults: [
      { q: 'How many BTU per hour is one “ton” of cooling?', choices: ['12,000', '1,000', '5,000', '24,000'], answer: 0 },
      { q: 'What does SEER measure?', choices: ['Seasonal cooling efficiency', 'Pipe size', 'Duct leakage', 'Fan noise'], answer: 0 },
      { q: 'What is the “heart” of an air conditioning system?', choices: ['The compressor', 'The filter', 'The thermostat', 'The drain pan'], answer: 0 },
      { q: 'A typical temperature drop across an AC coil is about…', choices: ['20°F', '2°F', '45°F', '60°F'], answer: 0 },
      { q: 'Duct static pressure is measured in…', choices: ['Inches of water column', 'Gallons', 'Watts', 'Cubic yards'], answer: 0 },
      { q: 'What does a run or start capacitor help do?', choices: ['Start and run motors', 'Filter air', 'Drain water', 'Cool the coil'], answer: 0 },
      { q: 'What rejects a chiller’s heat to the outdoors?', choices: ['Cooling tower', 'Thermostat cover', 'Door closer', 'Light switch'], answer: 0 },
      { q: 'BAS stands for…', choices: ['Building Automation System', 'Big Air Switch', 'Boiler And Steam', 'Branch Address Sheet'], answer: 0 },
      { q: 'VAV is short for…', choices: ['Variable Air Volume', 'Very Active Valve', 'Vent And Vacuum', 'Voltage At Vents'], answer: 0 },
      { q: 'A heat pump can…', choices: ['Heat and cool', 'Only cool', 'Only heat', 'Only move water'], answer: 0 },
      { q: 'Which Tudi office is in McKees Rocks?', choices: ['Pittsburgh', 'Tampa', 'Miami', 'Cleveland'], answer: 0 },
      { q: 'How many gifts are given in total in “The Twelve Days of Christmas”?', choices: ['364', '78', '144', '12'], answer: 0 },
      { q: 'Which movie features the Griswold family’s lights?', choices: ['National Lampoon’s Christmas Vacation', 'Elf', 'Home Alone', 'The Polar Express'], answer: 0 },
      { q: 'Which state first made Christmas an official holiday, in 1836?', choices: ['Alabama', 'Vermont', 'Oregon', 'Maine'], answer: 0 },
      { q: 'Who is credited with inventing modern air conditioning in 1902?', choices: ['Willis Carrier', 'Thomas Edison', 'Henry Ford', 'Nikola Tesla'], answer: 0 },
      { q: 'What does MERV rate on an air filter?', choices: ['Filter efficiency', 'Fan speed', 'Water usage', 'Noise level'], answer: 0 },
      { q: 'What does CFM measure?', choices: ['Airflow (cubic feet per minute)', 'Cooling fuel mix', 'Compressor frequency', 'Coil fin metric'], answer: 0 },
      { q: 'What does AHU stand for?', choices: ['Air Handling Unit', 'Active Heat Utility', 'Air Heating Upgrade', 'Auto Humidity Unit'], answer: 0 },
      { q: 'What refrigerant largely replaced R-22 in new home systems?', choices: ['R-410A', 'R-12', 'Propane only', 'Helium'], answer: 0 },
      { q: 'The comfortable indoor humidity range is about…', choices: ['30 to 50 percent', '5 to 10 percent', '70 to 90 percent', '100 percent'], answer: 0 },
      { q: 'Who first put electric lights on a Christmas tree, in 1882?', choices: ['Edward Johnson', 'Thomas Jefferson', 'Alexander Bell', 'Benjamin Franklin'], answer: 0 },
      { q: 'Which company’s ads in the 1930s helped shape the modern red-suited Santa?', choices: ['Coca-Cola', 'Pepsi', 'Ford', 'Sears only'], answer: 0 },
      { q: 'Heat always flows from…', choices: ['Hot to cold', 'Cold to hot', 'Wet to dry', 'Up to down'], answer: 0 },
      { q: 'Tudi Tampa was founded in…', choices: ['2007', '1995', '2003', '2012'], answer: 0 }
    ],
    pictures: [
      {
        q: 'Tap the Tudi red.',
        choices: [
          { label: 'Red', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#8E1838"/></svg>' },
          { label: 'Blue', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#3768A0"/></svg>' },
          { label: 'Green', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#1f8a4c"/></svg>' }
        ],
        answer: 0
      },
      {
        q: 'Tap the snow.',
        choices: [
          { label: 'Snow', get svg() { return Tudi.art.icon('snowflake'); } },
          { label: 'Sun', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" fill="#F5C518"/></svg>' },
          { label: 'Ball', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="16" fill="#E82429"/></svg>' }
        ],
        answer: 0
      },
      {
        q: 'Tap what cools a room.',
        choices: [
          { label: 'Fan', get svg() { return Tudi.art.icon('fan'); } },
          { label: 'Book', svg: '<svg viewBox="0 0 64 64"><rect x="14" y="12" width="16" height="40" fill="#F5C518"/><rect x="34" y="12" width="16" height="40" fill="#3768A0"/></svg>' },
          { label: 'Shoe', svg: '<svg viewBox="0 0 64 64"><path d="M10 40 H36 L48 28 H54 V44 H10 Z" fill="#c68642"/></svg>' }
        ],
        answer: 0
      },
      {
        q: 'Tap the hard hat.',
        choices: [
          { label: 'Hat', svg: '<svg viewBox="0 0 64 64"><path d="M12 40 H52 L44 22 H20 Z" fill="#F5C518"/><rect x="8" y="40" width="48" height="8" fill="#e2b000"/></svg>' },
          { label: 'Cup', svg: '<svg viewBox="0 0 64 64"><rect x="16" y="16" width="24" height="32" fill="#6fd4ff"/></svg>' },
          { label: 'Tree', svg: '<svg viewBox="0 0 64 64"><path d="M32 8 L48 28 H40 L52 44 H12 L24 28 H16 Z" fill="#1f8a4c"/></svg>' }
        ],
        answer: 0
      },
      {
        q: 'Tap Santa’s hat.',
        choices: [
          { label: 'Santa hat', get svg() { return Tudi.art.icon('hat'); } },
          { label: 'Star', get svg() { return Tudi.art.icon('star'); } },
          { label: 'Wrench', get svg() { return Tudi.art.icon('wrench'); } }
        ],
        answer: 0
      },
      {
        q: 'Tap the reindeer.',
        choices: [
          { label: 'Reindeer', svg: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="36" rx="14" ry="12" fill="#a86a3c"/><path d="M20 24 L16 10 M26 20 L24 8 M40 20 L42 8 M46 24 L52 10" stroke="#6b3e1f" stroke-width="3" fill="none"/></svg>' },
          { label: 'Fish', svg: '<svg viewBox="0 0 64 64"><ellipse cx="30" cy="32" rx="16" ry="10" fill="#3768A0"/><path d="M46 32 L58 22 V42 Z" fill="#3768A0"/></svg>' },
          { label: 'Car', svg: '<svg viewBox="0 0 64 64"><rect x="8" y="28" width="48" height="16" rx="4" fill="#E82429"/><circle cx="18" cy="46" r="5" fill="#111"/><circle cx="46" cy="46" r="5" fill="#111"/></svg>' }
        ],
        answer: 0
      },
      {
        q: 'Tap what hangs on a tree.',
        choices: [
          { label: 'Ornament', get svg() { return Tudi.art.icon('ornament'); } },
          { label: 'Spoon', svg: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="20" rx="10" ry="12" fill="#e8f4ff"/><rect x="29" y="30" width="6" height="24" fill="#e8f4ff"/></svg>' },
          { label: 'Phone', svg: '<svg viewBox="0 0 64 64"><rect x="22" y="10" width="20" height="44" rx="4" fill="#243044"/></svg>' }
        ],
        answer: 0
      },
      {
        q: 'Tap the thermometer.',
        choices: [
          { label: 'Thermometer', get svg() { return Tudi.art.icon('thermo'); } },
          { label: 'Clock', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="none" stroke="#6fd4ff" stroke-width="4"/><path d="M32 32 V20" stroke="#e8f4ff" stroke-width="3"/></svg>' },
          { label: 'Apple', svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="16" fill="#E82429"/><path d="M32 20 V12" stroke="#1f8a4c" stroke-width="3"/></svg>' }
        ],
        answer: 0
      }
    ]
  };
})(window.Tudi = window.Tudi || {});
