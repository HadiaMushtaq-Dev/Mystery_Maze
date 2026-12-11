const caseImageNames = {
  1: '01_blue_diamond',
  2: '02_room_207',
  3: '03_exam_papers',
  4: '04_wedding_necklace',
  5: '05_lighthouse'
};

const clueEvidenceImages = {
  1: {
    'emergency-light-checklist': 'evidence2/06_power_cut_panel.png',
    'camera-photograph': '02_camera_footage.jpg',
    'master-key-record': '01_master_key_record.jpg',
    'hina-camera-footage': '03_blue_fabric.jpg',
    'fake-fire-extinguisher': '05_fake_extinguisher.jpg',
    'cleaning-cart': 'evidence3/08_cleaning_cart (1).png',
    'opened-glass-box': 'evidence3/09_opened_glass_box.png'
  },
  2: {
    'taxi-log': 'evidence3/08_taxi_log.png',
    'hallway-footsteps': 'evidence3/09_hallway_footsteps.png',
    'second-tea-cup': '04_second_tea_cup.jpg',
    'window-no-footprints': '01_open_window.jpg',
    'hidden-tunnel-door': '03_hidden_painting_door.jpg',
    'tunnel-mud': 'evidence2/06_muddy_shoes.png',
    'tunnel-key': '05_tunnel_key.jpg'
  },
  3: {
    'library-sign-in': '06_library_signin.jpg',
    'garden-exam-pages': '07_garden_exam_pages.jpg',
    'missing-spare-key': '02_spare_key.jpg',
    'key-return-log': 'evidence3/08_key_return_log.png',
    'late-printer-history': '03_printer_history.jpg',
    'nadia-lab-footage': '04_lab_camera.jpg',
    'nadia-desk-evidence': '05_ink_fingers.jpg'
  },
  4: {
    'misha-family-video': 'evidence2/06_wedding_room_timeline.png',
    'saba-makeup-mirror': 'evidence2/04_makeup_mirror_video.png',
    'taimoor-guest-video': 'evidence3/08_taimoor_guest_video.png',
    'necklace-first-photo': '01_necklace_before_photo.jpg',
    'necklace-second-photo': '02_necklace_after_photo.jpg',
    'black-bag-thread': 'evidence2/05_black_thread.png',
    'necklace-camera-bag': 'evidence2/07_hidden_bag_pocket.png'
  },
  5: {
    'signal-recordings': 'evidence2/01_signal_recording.png',
    'lamp-room-wire': 'evidence2/02_lighthouse_wire.png',
    'salman-boat-log': 'evidence3/03_salman_boat_log.png',
    'wire-shop-record': 'evidence3/04_wire_shop_record.png',
    'imran-footprints': 'evidence3/05_imran_footprints.png',
    'red-boat-coins': 'evidence3/06_red_boat_coins.png',
    'naveed-basement': 'evidence2/07_naveed_basement.png'
  }
};

function optimizedImagePath(image) {
  return image.replace(/\.(?:png|jpe?g)$/i, '.jpg');
}

export function caseImages(levelNumber) {
  const name = caseImageNames[Number(levelNumber)];
  if (!name) return { main: '', evidence: '' };
  return {
    main: `/images/optimized/${name}_main.jpg`,
    evidence: `/images/optimized/${name}_evidence.jpg`
  };
}

export function evidenceImage(levelNumber, clueKey) {
  const image = clueEvidenceImages[Number(levelNumber)]?.[clueKey];
  return image ? `/images/optimized/evidence/${optimizedImagePath(image)}` : '';
}
