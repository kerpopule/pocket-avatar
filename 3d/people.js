export const WHO = {
  Athlete: {
    male: { name: 'Kai Moreno', role: 'Sprinter', story: 'Cannot stand still. Warms up in lifts and cheers for everybody, also for rivals.', moves: [['stretch-full-body', 'Warm up'], ['sprint', 'Sprint'], ['victory-fist-pump', 'Win']] },
    female: { name: 'Leo Reyes', role: 'Gymnast', story: 'Calm before a jump and loud after it. Counts every landing under his breath.', moves: [['stretch-long-2', 'Warm up'], ['cartwheel', 'Cartwheel'], ['rb-f-cheer-01', 'Win']] },
  },
  Survivor: {
    male: { name: 'Cole Brandt', role: 'Mountain scout', story: 'Slept outside for eleven winters. Speaks little, sees everything and never sits with his back to a door.', moves: [['sneak-creep-and-pause', 'Sneak'], ['climbup-1m', 'Climb'], ['drinking-from-a-bottle', 'Rest']] },
    female: { name: 'Wren Calloway', role: 'Archer and tracker', story: 'Reads mud like a newspaper. Patient with animals, short with people.', moves: [['sneak-low-2', 'Stalk'], ['bow-draw-and-shoot', 'Shoot'], ['roll', 'Dodge']] },
  },
  Agent: {
    male: { name: 'Marcus Adeyemi', role: 'Field agent', story: 'Always polite, always early. The worst news arrives in his softest voice.', moves: [['rb-m-cell-phone-talk-01', 'Take a call'], ['punch-sequence', 'Fight'], ['bow-politely', 'Say goodbye']] },
    female: { name: 'Yuna Seo', role: 'Infiltrator', story: 'Forgets no face and leaves no trace. Collects bad hotel paintings.', moves: [['rb-f-cell-phone-talk-01', 'Take a call'], ['karate-form', 'Train'], ['land-three-point', 'Drop in']] },
  },
  Mechanic: {
    male: { name: 'Gus Petrov', role: 'Garage owner', story: 'Repairs first and asks for the price later. Tells one joke, and tells it daily.', moves: [['hammering-a-nail', 'Hammer'], ['confused', 'Shrug'], ['dance-twist', 'Dance']] },
    female: { name: 'Imani Brooks', role: 'Engine builder', story: 'Hears a loose bolt from across the street. Hums while working and wins every argument about tools.', moves: [['tightening-a-bolt', 'Fix'], ['sawing', 'Saw'], ['dance-moonwalk', 'Celebrate']] },
  },
};
export const who = (tpl, sex) => WHO[tpl]?.[sex] || { name: tpl, role: '', story: '', moves: [] };
