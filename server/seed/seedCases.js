import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import Case from '../models/Case.js';
import User from '../models/User.js';
import Achievement from '../models/Achievement.js';

const clue = (name, description, location, icon) => ({
  key: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  name, description, location, icon
});
const roomObject = (name, description, location, clueId, scene) => ({ name, description, location, clueId, scene });
const suspect = (name, role, background, statement, contradictionClueIds = [], memorableIdentity = '') => ({ name, role, background, statement, contradictionClueIds, memorableIdentity });
const connection = (clueIds, explanation) => ({ clueIds, explanation });

const caseDefinitions = [
  {
    title: 'The Missing Blue Diamond',
    description: 'During a power cut at the Lahore Heritage Museum, the Moon of Lahore diamond disappears from its locked glass box.',
    levelNumber: 1, difficulty: 'Easy', estimatedDuration: '15 min', environment: 'study',
    storyIntroduction: 'The Lahore Heritage Museum is holding a special exhibition. During a three-minute power cut, the alarm stops and the rare Moon of Lahore diamond vanishes.',
    openingScene: 'The glass box is not broken, every museum door is locked, and four people had reasons to be near the exhibition hall. Find out who used a key during the blackout.',
    sceneDetails: [{ name: 'Museum exhibition hall', description: 'Examine the checklist, camera evidence, cleaning cart, glass box, key records, security footage, and the suspicious fire extinguisher in one investigation scene.' }],
    closingScene: 'The diamond is found inside a fake fire extinguisher in Hina’s office. It was scheduled to be removed during maintenance the next morning.',
    nextMessage: 'The Moon of Lahore is recovered. Four mysteries remain.',
    roomObjects: [
      roomObject('Emergency-light checklist', 'Areeba’s checklist places her in the west hall when the power failed.', 'West hall desk', 'emergency-light-checklist', 'Museum exhibition hall'),
      roomObject('Camera photograph', 'Bilal’s camera captured Usman’s cleaning cart near the display case during the blackout.', 'Exhibition hall', 'camera-photograph', 'Museum exhibition hall'),
      roomObject('Cleaning cart', 'The cart has hallway dust but no glass dust or diamond marks.', 'Display room', 'cleaning-cart', 'Museum exhibition hall'),
      roomObject('Locked glass box', 'The box was opened with a key rather than broken.', 'Diamond display', 'opened-glass-box', 'Museum exhibition hall'),
      roomObject('Master-key record', 'Museum records show that Hina’s master key was used during the power cut.', 'Security desk', 'master-key-record', 'Museum exhibition hall'),
      roomObject('Hall camera and blue fabric', 'A camera shows Hina entering the hall, and blue fabric matching her handbag is inside the box.', 'Exhibition hall', 'hina-camera-footage', 'Museum exhibition hall'),
      roomObject('Fake fire extinguisher', 'The missing diamond is hidden inside a fake extinguisher in Hina’s office.', 'Manager’s office', 'fake-fire-extinguisher', 'Museum exhibition hall')
    ],
    clues: [
      clue('Emergency-Light Checklist', 'Areeba’s checklist places her in the west hall during the power cut.', 'West hall desk', 'checklist'),
      clue('Camera Photograph', 'Bilal’s camera shows Usman’s cart near the display case during the blackout.', 'Exhibition hall', 'photo'),
      clue('Cleaning Cart', 'The cart has hallway dust but no glass dust or diamond marks.', 'Display room', 'cart'),
      clue('Opened Glass Box', 'The box was opened with a key, not broken.', 'Diamond display', 'box'),
      clue('Master Key Record', 'Museum records show Hina’s master key was used during the power cut.', 'Security desk', 'key'),
      clue('Hina Camera Footage', 'Hina entered the exhibition hall, and blue fabric matching her handbag was found inside the box.', 'Exhibition hall', 'camera'),
      clue('Fake Fire Extinguisher', 'The Moon of Lahore is hidden in Hina’s office inside a fake fire extinguisher.', 'Manager’s office', 'diamond')
    ],
    suspects: [
      suspect('Areeba Khan', 'Museum guide', 'Areeba was checking emergency lights near the west hall.', 'I was checking the emergency lights. I never went near the diamond.', ['emergency-light-checklist'], 'Knows the museum'),
      suspect('Bilal Ahmed', 'Photographer', 'Bilal was taking exhibition photographs when his camera briefly stopped.', 'I was taking pictures when the lights went out.', ['camera-photograph'], 'Has the camera'),
      suspect('Usman Sheikh', 'Cleaner', 'Usman’s cart was near the display room, but he was cleaning the hallway.', 'My cart was near the display room, but I did not touch the glass box.', ['cleaning-cart', 'camera-photograph'], 'Has the cleaning cart'),
      suspect('Hina Raza', 'Museum manager', 'Hina had a master key and a large debt she had kept private.', 'I stayed in my office during the power cut and came to the hall only afterward.', ['master-key-record', 'hina-camera-footage'], 'Has the master key')
    ],
    evidenceConnections: [
      connection(['opened-glass-box', 'master-key-record'], 'The box was opened with a key, and the access record identifies Hina’s key during the blackout.'),
      connection(['hina-camera-footage', 'fake-fire-extinguisher'], 'Hina entered the hall and the diamond was later found hidden in an item from her office.'),
      connection(['camera-photograph', 'cleaning-cart'], 'The photograph places Usman nearby, but the cart has no glass dust or diamond marks.')
    ],
    solution: {
      responsible: 'Hina Raza', motive: 'Sell the diamond to pay a large debt',
      happened: 'Hina used her master key during the power cut, removed the diamond, and hid it inside a fake fire extinguisher in her office.',
      evidenceNames: ['Opened Glass Box', 'Master Key Record', 'Hina Camera Footage', 'Fake Fire Extinguisher'],
      explanation: 'Hina used the blackout to open the box with her master key. The camera and blue fabric connect her to the display, and the diamond was found hidden in her office.'
    },
    rewardPoints: 100, finalQuestion: 'Who took the Moon of Lahore diamond during the power cut?'
  },
  {
    title: 'The Secret in Room 207',
    description: 'Travel writer Hamza Malik disappears from a locked guesthouse room during a night of heavy rain and fog.',
    levelNumber: 2, difficulty: 'Easy–Medium', estimatedDuration: '15 min', environment: 'library',
    storyIntroduction: 'Hamza was asking questions about an old guesthouse in Murree. By morning, his wallet, suitcase, and phone remain in Room 207, but Hamza is gone.',
    openingScene: 'The room was locked from the inside and the window is open. The wet ground outside has no footprints. Someone may know a way out that is not visible from the guesthouse.',
    sceneDetails: [{ name: 'Guesthouse common room', description: 'Review the travel log, witness statements, room window, painting, tunnel traces, and the key that explains the impossible locked room.' }],
    closingScene: 'Hamza is found safe at the end of the tunnel, gathering evidence about the passage. Fahad helped him disappear to protect his grandfather’s name.',
    nextMessage: 'Room 207 is no longer a locked-room mystery. Three investigations remain.',
    roomObjects: [
      roomObject('Taxi log', 'Rashid’s log shows he left Murree after dropping Hamza at the guesthouse.', 'Reception desk', 'taxi-log', 'Guesthouse common room'),
      roomObject('Hallway witness note', 'Sana heard footsteps after Fahad said he had returned to the kitchen.', 'Reception desk', 'hallway-footsteps', 'Guesthouse common room'),
      roomObject('Second tea cup', 'Nimra saw Fahad carrying a second cup toward Room 207 at 9:25 p.m.', 'Dining room', 'second-tea-cup', 'Guesthouse common room'),
      roomObject('Open window', 'The window is open, but wet ground outside has no footprints.', 'Room 207', 'window-no-footprints', 'Guesthouse common room'),
      roomObject('Painting and arrow', 'Hamza’s notebook points behind a painting, where a hidden tunnel door is found.', 'Room 207', 'hidden-tunnel-door', 'Guesthouse common room'),
      roomObject('Mud-covered shoes', 'Mud from the tunnel is stuck to Fahad’s shoes.', 'Kitchen entrance', 'tunnel-mud', 'Guesthouse common room'),
      roomObject('Small tunnel key', 'Fahad has a key that opens the hidden passage.', 'Kitchen entrance', 'tunnel-key', 'Guesthouse common room')
    ],
    clues: [
      clue('Taxi Log', 'Rashid left Murree after dropping Hamza at the guesthouse.', 'Reception desk', 'log'),
      clue('Hallway Footsteps', 'Sana heard footsteps after Fahad said he was back in the kitchen.', 'Reception desk', 'footsteps'),
      clue('Second Tea Cup', 'Nimra saw Fahad carrying a second cup toward Room 207 at 9:25 p.m.', 'Dining room', 'cup'),
      clue('Window No Footprints', 'The window is open, but wet ground outside has no footprints.', 'Room 207', 'window'),
      clue('Hidden Tunnel Door', 'Hamza’s notebook leads to a secret tunnel behind a painting.', 'Room 207', 'tunnel'),
      clue('Tunnel Mud', 'Mud from the hidden tunnel is found on Fahad’s shoes.', 'Kitchen entrance', 'mud'),
      clue('Tunnel Key', 'Fahad has the key to the hidden passage.', 'Kitchen entrance', 'key')
    ],
    suspects: [
      suspect('Sana Javed', 'Owner’s daughter', 'Sana knew Hamza was asking about the old building and heard movement at night.', 'Hamza kept asking questions, but I did not know where he went.', ['hallway-footsteps'], 'Hears late-night footsteps'),
      suspect('Fahad Iqbal', 'Guesthouse worker', 'Fahad served Hamza tea and knows the building’s old service routes.', 'I gave Hamza tea at nine and returned to the kitchen.', ['second-tea-cup', 'tunnel-mud', 'tunnel-key'], 'Knows the hidden tunnel'),
      suspect('Nimra Tariq', 'Guest', 'Nimra argued with Hamza about questions involving her family.', 'I left Hamza in the dining room after our argument.', ['second-tea-cup'], 'Saw Fahad with a second tea cup'),
      suspect('Rashid Ali', 'Taxi driver', 'Rashid drove Hamza to the guesthouse during the storm.', 'I did not return that night and did not drive him anywhere.', ['taxi-log'], 'Drove Hamza to the guesthouse')
    ],
    evidenceConnections: [
      connection(['window-no-footprints', 'hidden-tunnel-door'], 'The open window is a false exit because the wet ground has no footprints; the tunnel provides the real route.'),
      connection(['second-tea-cup', 'tunnel-mud'], 'Fahad was near Room 207 after his stated time, and the tunnel mud places him in the hidden passage.'),
      connection(['tunnel-key', 'hidden-tunnel-door'], 'Fahad had the key that opens the route Hamza used to leave.')
    ],
    solution: {
      responsible: 'Fahad Iqbal', motive: 'Protect his grandfather from an old false smuggling accusation',
      happened: 'Fahad helped Hamza leave Room 207 through the hidden tunnel while Hamza collected evidence about the passage.',
      evidenceNames: ['Second Tea Cup', 'Hidden Tunnel Door', 'Tunnel Mud', 'Tunnel Key'],
      explanation: 'Fahad helped Hamza use the hidden tunnel. The second tea cup places him near the room, while the mud and key connect him to the passage. Hamza was safe and gathering evidence.'
    },
    rewardPoints: 150, finalQuestion: 'Who helped Hamza leave Room 207, and how did he escape?'
  },
  {
    title: 'The Stolen Exam Papers',
    description: 'Exam papers disappear from the locked office at Bright Future School, and photographs of the questions appear in a student group chat.',
    levelNumber: 3, difficulty: 'Medium', estimatedDuration: '15 min', environment: 'clocktower',
    storyIntroduction: 'Bright Future School is preparing final examinations. One morning the papers are missing, and leaked photographs are already circulating among students.',
    openingScene: 'The office door is undamaged, the computer lab was used late at night, and four people offer different explanations for the leak.',
    sceneDetails: [{ name: 'School administration area', description: 'Examine school records, recovered pages, key logs, printer history, security footage, and the desk where the missing key was hidden.' }],
    closingScene: 'Nadia sent the papers to another student instead of giving them directly to her failing younger brother. The leak was a desperate family decision, not a random student prank.',
    nextMessage: 'The exam leak is explained. Two investigations remain.',
    roomObjects: [
      roomObject('Library sign-in record', 'Maham’s record shows she stayed in the library during the important time.', 'School library', 'library-sign-in', 'School administration area'),
      roomObject('Garden exam pages', 'Daniyal’s fingerprints are on pages he found, but the pages were photographed before he touched them.', 'School garden', 'garden-exam-pages', 'School administration area'),
      roomObject('Computer-lab key log', 'Kashif’s key was returned at 10:05 p.m., before the lab was used at 11:45 p.m.', 'Computer lab', 'key-return-log', 'School administration area'),
      roomObject('Damaged-free office door', 'The office has no damage, and the principal’s spare key is missing.', 'Principal’s office', 'missing-spare-key', 'School administration area'),
      roomObject('Printer history', 'The exam papers were printed again at 11:45 p.m. using Nadia’s staff password.', 'Computer lab', 'late-printer-history', 'School administration area'),
      roomObject('Computer-lab camera', 'A camera shows Nadia entering the computer lab late at night.', 'Computer lab', 'nadia-lab-footage', 'School administration area'),
      roomObject('Nadia’s desk', 'The spare key and fresh printer ink are found in Nadia’s desk and on her fingers.', 'Secretary’s office', 'nadia-desk-evidence', 'School administration area')
    ],
    clues: [
      clue('Library Sign In', 'Maham stayed in the library during the important time.', 'School library', 'record'),
      clue('Garden Exam Pages', 'Daniyal touched pages that had already been photographed before he found them.', 'School garden', 'pages'),
      clue('Key Return Log', 'Kashif returned his computer-lab key at 10:05 p.m.', 'Computer lab', 'key'),
      clue('Missing Spare Key', 'The office door was not damaged, but the principal’s spare key is missing.', 'Principal’s office', 'lock'),
      clue('Late Printer History', 'The papers were printed at 11:45 p.m. using Nadia’s staff password.', 'Computer lab', 'printer'),
      clue('Nadia Lab Footage', 'A camera shows Nadia entering the computer lab.', 'Computer lab', 'camera'),
      clue('Nadia Desk Evidence', 'The spare key is in Nadia’s desk, and fresh printer ink is on her fingers.', 'Secretary’s office', 'desk')
    ],
    suspects: [
      suspect('Maham Siddiqui', 'Top student', 'Maham wanted good marks but was studying in the library.', 'I was studying in the library. I did not steal the papers.', ['library-sign-in'], 'Was in the library'),
      suspect('Daniyal Shah', 'Student', 'Daniyal found pages in the garden and sent them to expose cheating.', 'I sent the pages because I wanted everyone to know someone was cheating.', ['garden-exam-pages'], 'Found exam pages in the garden'),
      suspect('Kashif Mehmood', 'Computer lab assistant', 'Kashif manages the lab keys and printer access.', 'I locked the lab at ten and went home.', ['key-return-log'], 'Controls the lab keys'),
      suspect('Nadia Farooq', 'Principal’s secretary', 'Nadia could access office records and had a personal reason to help a failing student.', 'I entered the office only for documents and did not touch the exam papers.', ['late-printer-history', 'nadia-lab-footage', 'nadia-desk-evidence'], 'Has the spare key and printer access')
    ],
    evidenceConnections: [
      connection(['missing-spare-key', 'late-printer-history'], 'The undamaged office and missing spare key show how the papers were accessed before being printed again.'),
      connection(['nadia-lab-footage', 'nadia-desk-evidence'], 'Nadia entered the lab, and the spare key and printer ink connect her to both access and printing.'),
      connection(['garden-exam-pages', 'late-printer-history'], 'Daniyal handled pages after they were photographed, while the printer history identifies the earlier source.')
    ],
    solution: {
      responsible: 'Nadia Farooq', motive: 'Help her failing younger brother pass his exams',
      happened: 'Nadia used the spare key to enter the principal’s office and printed copies in the computer lab with her staff password.',
      evidenceNames: ['Missing Spare Key', 'Late Printer History', 'Nadia Lab Footage', 'Nadia Desk Evidence'],
      explanation: 'Nadia used the spare key, entered the lab, and printed the papers with her own staff password. The ink and key in her desk prove she arranged the leak.'
    },
    rewardPoints: 200, finalQuestion: 'Who copied the exam papers, and why were they leaked?'
  },
  {
    title: 'The Vanishing Wedding Necklace',
    description: 'A valuable diamond necklace disappears from a bride’s room just before a large Karachi wedding ceremony.',
    levelNumber: 4, difficulty: 'Medium–Hard', estimatedDuration: '15 min', environment: 'archive',
    storyIntroduction: 'The bride’s room is crowded with relatives, makeup artists, and photographers. The jewellery box remains on the bed, but the necklace is gone.',
    openingScene: 'Two photographs narrow the disappearance to five minutes. Everyone has an explanation, but one camera bag was placed close enough to hide the truth.',
    sceneDetails: [{ name: 'Wedding preparation room', description: 'Compare the family video, makeup mirror, guest video, time-stamped photographs, camera bag, and the jewellery box in one busy scene.' }],
    closingScene: 'The necklace is found in a hidden pocket of Yasir’s camera bag. He left the jewellery box on the bed so the family would suspect one another.',
    nextMessage: 'The wedding necklace is recovered. One final mystery remains.',
    roomObjects: [
      roomObject('Family video', 'The video shows Misha leaving the room before the necklace disappears.', 'Bride’s room', 'misha-family-video', 'Wedding preparation room'),
      roomObject('Makeup mirror', 'The mirror shows Saba beside the bride throughout the important five minutes.', 'Bride’s room', 'saba-makeup-mirror', 'Wedding preparation room'),
      roomObject('Guest video', 'Taimoor is visible outside greeting guests when the necklace disappears.', 'Wedding hall', 'taimoor-guest-video', 'Wedding preparation room'),
      roomObject('First time-stamped photo', 'A photograph taken at 8:10 p.m. shows the necklace on the bed.', 'Bride’s room', 'necklace-first-photo', 'Wedding preparation room'),
      roomObject('Second time-stamped photo', 'Five minutes later the necklace is gone and Yasir’s bag is beside the wardrobe.', 'Bride’s room', 'necklace-second-photo', 'Wedding preparation room'),
      roomObject('Black thread', 'A black thread from Yasir’s camera bag is caught inside the jewellery box.', 'Jewellery box', 'black-bag-thread', 'Wedding preparation room'),
      roomObject('Camera bag pocket', 'The necklace is hidden inside a pocket of Yasir’s camera bag.', 'Wardrobe', 'necklace-camera-bag', 'Wedding preparation room')
    ],
    clues: [
      clue('Misha Family Video', 'Misha left the room before the necklace disappeared.', 'Bride’s room', 'video'),
      clue('Saba Makeup Mirror', 'Saba remained beside the bride during the important five minutes.', 'Bride’s room', 'mirror'),
      clue('Taimoor Guest Video', 'Taimoor was outside greeting guests during the disappearance.', 'Wedding hall', 'video'),
      clue('Necklace First Photo', 'The necklace was on the bed at 8:10 p.m.', 'Bride’s room', 'photo'),
      clue('Necklace Second Photo', 'Five minutes later the necklace was gone and Yasir’s bag was beside the wardrobe.', 'Bride’s room', 'photo'),
      clue('Black Bag Thread', 'A black thread from Yasir’s camera bag is caught inside the jewellery box.', 'Jewellery box', 'thread'),
      clue('Necklace Camera Bag', 'The necklace is found in a hidden pocket of Yasir’s camera bag.', 'Wardrobe', 'necklace')
    ],
    suspects: [
      suspect('Misha Noor', 'Bride’s cousin', 'Misha arranged gifts and left to speak with the bride’s mother.', 'I was helping with gifts, then I left the room.', ['misha-family-video'], 'Arranged the wedding gifts'),
      suspect('Saba Aslam', 'Makeup artist', 'Saba stayed beside the bride and worked in front of the room mirror.', 'I stayed beside the bride and never went near the jewellery box.', ['saba-makeup-mirror'], 'Stayed beside the bride'),
      suspect('Yasir Qureshi', 'Photographer', 'Yasir was taking photographs and placed his camera bag beside the wardrobe.', 'I was taking pictures the whole time, but I did not touch the necklace.', ['necklace-second-photo', 'black-bag-thread', 'necklace-camera-bag'], 'Has the camera bag'),
      suspect('Taimoor Khan', 'Bride’s brother', 'Taimoor argued with Misha but was outside greeting guests.', 'I was outside when the necklace disappeared.', ['taimoor-guest-video'], 'Welcomed guests outside')
    ],
    evidenceConnections: [
      connection(['necklace-first-photo', 'necklace-second-photo'], 'The two photographs narrow the disappearance to a five-minute window.'),
      connection(['necklace-second-photo', 'black-bag-thread'], 'Yasir’s bag was beside the wardrobe during the window, and its thread was caught in the jewellery box.'),
      connection(['black-bag-thread', 'necklace-camera-bag'], 'The thread links the jewellery box to the bag where the necklace was hidden.')
    ],
    solution: {
      responsible: 'Yasir Qureshi', motive: 'Sell the necklace to repay gambling debt',
      happened: 'Yasir placed his camera bag near the wardrobe and put the necklace inside it while taking photographs.',
      evidenceNames: ['Necklace Second Photo', 'Black Bag Thread', 'Necklace Camera Bag', 'Necklace First Photo'],
      explanation: 'The time-stamped photographs show when the necklace vanished. Yasir’s bag was in position, its thread was inside the box, and the necklace was found in the same bag.'
    },
    rewardPoints: 250, finalQuestion: 'Who took the wedding necklace, and how was it hidden?'
  },
  {
    title: 'The Lighthouse Message',
    description: 'Strange signals flash from a lighthouse near Gwadar, and fisherman Naveed Baloch disappears after sending a warning about a red boat.',
    levelNumber: 5, difficulty: 'Hard', estimatedDuration: '15 min', environment: 'final',
    storyIntroduction: 'A quiet fishing village near Gwadar is frightened by a strange lighthouse signal. Then Naveed disappears after sending: “The red boat knows the truth.”',
    openingScene: 'The villagers suspect a ghostly warning, but the signal stops whenever the lighthouse keeper leaves. Follow the records, footprints, wire, and red boat evidence.',
    sceneDetails: [{ name: 'Gwadar lighthouse and shore', description: 'Review signal recordings, boat logs, shop records, lamp-room evidence, the red boat, and the basement where Naveed is found.' }],
    closingScene: 'Naveed is found locked in the lighthouse basement. The signals were not supernatural; Imran created them to keep villagers away from the shore and his shipwreck coins.',
    nextMessage: 'The lighthouse message is understood. The investigation is complete.',
    roomObjects: [
      roomObject('Signal recordings', 'Zoya’s recordings show that the signals stop whenever Imran leaves the lighthouse.', 'Village study', 'signal-recordings', 'Gwadar lighthouse and shore'),
      roomObject('Boat log', 'Salman’s log shows he was far out at sea when Naveed disappeared.', 'Harbour office', 'salman-boat-log', 'Gwadar lighthouse and shore'),
      roomObject('Wire shop record', 'Farah’s record shows Imran bought a coil of wire the day before the signals began.', 'Village shop', 'wire-shop-record', 'Gwadar lighthouse and shore'),
      roomObject('Lamp-room wire', 'A new wire is connected to the lamp, and only Imran has the lamp-room key.', 'Lighthouse lamp room', 'lamp-room-wire', 'Gwadar lighthouse and shore'),
      roomObject('Fresh lamp-room footprints', 'Fresh footprints in the dusty lamp room match Imran’s shoes.', 'Lighthouse lamp room', 'imran-footprints', 'Gwadar lighthouse and shore'),
      roomObject('Red boat box', 'A box under the red boat contains shipwreck coins, and Imran has its key.', 'Red boat', 'red-boat-coins', 'Gwadar lighthouse and shore'),
      roomObject('Lighthouse basement', 'Naveed is found locked in the lighthouse basement.', 'Lighthouse basement', 'naveed-basement', 'Gwadar lighthouse and shore')
    ],
    clues: [
      clue('Signal Recordings', 'The signals stop whenever Imran leaves the lighthouse.', 'Village study', 'recording'),
      clue('Salman Boat Log', 'Salman was far out at sea when Naveed disappeared.', 'Harbour office', 'log'),
      clue('Wire Shop Record', 'Imran bought a coil of wire the day before the signals began.', 'Village shop', 'receipt'),
      clue('Lamp Room Wire', 'A new wire is connected to the lamp, and only Imran has the lamp-room key.', 'Lighthouse lamp room', 'wire'),
      clue('Imran Footprints', 'Fresh footprints in the dusty lamp room match Imran’s shoes.', 'Lighthouse lamp room', 'footprints'),
      clue('Red Boat Coins', 'A box under the red boat contains shipwreck coins, and Imran has its key.', 'Red boat', 'coins'),
      clue('Naveed Basement', 'Naveed is found locked in the lighthouse basement.', 'Lighthouse basement', 'basement')
    ],
    suspects: [
      suspect('Zoya Karim', 'Student', 'Zoya recorded the signals to understand them but never entered the lighthouse.', 'I recorded the signals, but I did not enter the lighthouse.', ['signal-recordings'], 'Recorded the signals'),
      suspect('Salman Baloch', 'Fisherman', 'Salman argued with Naveed but was fishing far out at sea.', 'I was fishing far out at sea when Naveed disappeared.', ['salman-boat-log'], 'Was out at sea'),
      suspect('Imran Shah', 'Lighthouse keeper', 'Imran controlled the lamp room and had found valuable coins from an old shipwreck.', 'The strange lights are probably caused by old wiring.', ['lamp-room-wire', 'imran-footprints', 'red-boat-coins', 'naveed-basement'], 'Holds the lamp-room key'),
      suspect('Farah Akhtar', 'Shopkeeper', 'Farah sold Imran wire but did not know what he planned to do with it.', 'Imran bought wire, but I did not know his plan.', ['wire-shop-record'], 'Sold Imran the wire')
    ],
    evidenceConnections: [
      connection(['signal-recordings', 'lamp-room-wire'], 'The signal timing and new wire show that the lighthouse flashes were deliberately controlled.'),
      connection(['imran-footprints', 'red-boat-coins'], 'Imran was in the lamp room and held the key to the hidden shipwreck coins.'),
      connection(['red-boat-coins', 'naveed-basement'], 'The coins explain Imran’s motive, while the basement proves he silenced Naveed.')
    ],
    solution: {
      responsible: 'Imran Shah', motive: 'Keep and secretly sell valuable shipwreck coins',
      happened: 'Imran connected the wire to create strange signals and locked Naveed in the basement after Naveed discovered his secret.',
      evidenceNames: ['Lamp Room Wire', 'Imran Footprints', 'Red Boat Coins', 'Naveed Basement'],
      explanation: 'Imran controlled the signals, had the lamp-room access, and left matching footprints. The coins reveal his motive, while Naveed’s discovery led to the basement confinement.'
    },
    rewardPoints: 500, finalQuestion: 'Who created the lighthouse signals, and why was Naveed locked away?'
  }
];

const reportOptions = {
  1: {
    motives: ['Sell the diamond to pay a large debt', 'Protect the museum collection from a hidden buyer', 'Borrow the diamond temporarily for a private appraisal'],
    events: ['Hina used her master key during the power cut, removed the diamond, and hid it inside a fake fire extinguisher in her office.', 'Usman used the blackout to break the box and carry the diamond out in his cleaning cart.', 'Bilal switched off his camera, took the diamond, and hid it behind the west hall lights.']
  },
  2: {
    motives: ['Protect his grandfather from an old false smuggling accusation', 'Kidnap Hamza to stop him publishing a travel story', 'Steal Hamza’s wallet and leave him outside the guesthouse'],
    events: ['Fahad helped Hamza leave Room 207 through the hidden tunnel while Hamza collected evidence about the passage.', 'Rashid drove Hamza away through the storm after entering the room through the window.', 'Nimra locked Hamza in the dining room after their argument and hid his phone.']
  },
  3: {
    motives: ['Help her failing younger brother pass his exams', 'Sell the papers to students for personal profit', 'Protect the principal from blame for losing the exam papers'],
    events: ['Nadia used the spare key to enter the principal’s office and printed copies in the computer lab with her staff password.', 'Daniyal entered the office through a damaged door and photographed the papers in the garden.', 'Kashif printed the papers before leaving and gave the copies to Maham in the library.']
  },
  4: {
    motives: ['Sell the necklace to repay gambling debt', 'Hide the necklace to test the family’s security', 'Borrow the necklace to pay for the wedding photography'],
    events: ['Yasir placed his camera bag near the wardrobe and put the necklace inside it while taking photographs.', 'Misha moved the necklace with the gifts and returned after the family began searching.', 'Taimoor took the necklace outside and hid it among the wedding decorations.']
  },
  5: {
    motives: ['Keep and secretly sell valuable shipwreck coins', 'Create a signal to guide fishing boats safely to shore', 'Protect the lighthouse from villagers who wanted it closed'],
    events: ['Imran connected the wire to create strange signals and locked Naveed in the basement after Naveed discovered his secret.', 'Salman created the signals from his boat and hid Naveed to protect the village from a storm.', 'Zoya changed the lighthouse recordings and placed the coins under the red boat as a school project.']
  }
};

const compactCases = caseDefinitions.map((caseData) => {
  const clueKeys = new Set(caseData.clues.slice(0, 7).map((item) => item.key));
  const clues = caseData.clues.slice(0, 7);
  return {
    ...caseData,
    clues,
    roomObjects: caseData.roomObjects.slice(0, 7),
    evidenceConnections: caseData.evidenceConnections.filter((item) => item.clueIds.every((key) => clueKeys.has(key))),
    solution: {
      ...caseData.solution,
      motiveOptions: reportOptions[caseData.levelNumber].motives,
      happenedOptions: reportOptions[caseData.levelNumber].events
    }
  };
});

await connectDb();
for (const caseData of compactCases) {
  await Case.findOneAndUpdate(
    { levelNumber: caseData.levelNumber },
    { $set: caseData },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
const achievements = [
  { title: 'First Clue', description: 'Discover your first piece of evidence.', points: 10, condition: 'cluesDiscovered >= 1' },
  { title: 'Statement Breaker', description: 'Expose a contradiction between a suspect and the evidence.', points: 25, condition: 'contradictionFound >= 1' },
  { title: 'Case Closed', description: 'Complete your first investigation.', points: 50, condition: 'completedCases >= 1' },
  { title: 'Master Investigator', description: 'Complete all five levels.', points: 150, condition: 'completedCases >= 5' },
  { title: 'Perfect Investigation', description: 'Complete a level without using hints.', points: 75, condition: 'hintsUsed === 0' }
];
for (const achievement of achievements) {
  await Achievement.findOneAndUpdate({ title: achievement.title }, { $setOnInsert: achievement }, { upsert: true });
}
const adminEmail = process.env.ADMIN_EMAIL;
if (adminEmail) {
  await User.findOneAndUpdate(
    { email: adminEmail },
    { username: 'The Archivist', email: adminEmail, password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'change-me', 10), role: 'admin' },
    { upsert: true, new: true }
  );
}
console.log('Seeded the five Mystery Maze detective cases and achievements.');
await mongoose.disconnect();
