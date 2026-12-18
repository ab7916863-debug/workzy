/* WorkZy ka Main Controller */

// --- WORKZYE REAL-TIME BACKEND SOCKET CONNECTION ---
window.socket = socket = (typeof io !== 'undefined') ? io() : (window.io ? window.io() : null);
if (socket) {
    socket.on('connect', () => {
        console.log('[Socket] Connected to backend successfully! ID:', socket.id);
        
        // Default logged-in user profile se ID register karo
        const currentUserId = (typeof defaultMyProfile !== 'undefined' && defaultMyProfile.id) 
            ? defaultMyProfile.id 
            : 'real_user_00183';
        socket.emit('register_user', { userId: currentUserId });
    });

    // Real-time message receive listener
    socket.on('receive_message', (payload) => {
        console.log('[Socket] Incoming real-time message:', payload);
        if (typeof appendMessageToChatUI === 'function') {
            appendMessageToChatUI(payload.content, 'received', payload.senderId);
        }
    });
} else {
    console.warn('[Socket] Socket client script abhi tak load nahi hui ya server unreachable hai.');
}


// 1. Permanent Default Profile Setup (UID: 00183)
const defaultMyProfile = {
  id: "real_user_00183",
  uid: "00183",
  photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&q=80",
  name: "Azam Beg A",
  category: "Degree Holders",
  role: "Developer",
  state: "Karnataka",
  district: "Shivamogga",
  taluk: "Shikaripura",
  pay: "950/Day",
  blood: "AB+",
  emergContact: "+91 63622 15125",
  rating: "5.0",
  reviews: 1,
  desc: "2 years of experience in computer science & software development.",
  phone: "+91 63622 15125"
};

let currentUploadedPhoto = null;

function getMyStoredProfile() {
  const stored = localStorage.getItem('jobconnect_my_profile');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (!parsed.photo) parsed.photo = defaultMyProfile.photo;
      return parsed;
    } catch (e) {
      return defaultMyProfile;
    }
  }
  localStorage.setItem('jobconnect_my_profile', JSON.stringify(defaultMyProfile));
  return defaultMyProfile;
}

function syncRegisteredProfileIntoDatabase() {
  const profile = getMyStoredProfile();
  if (typeof seekersData !== 'undefined') {
    const existingIdx = seekersData.findIndex(p => p.uid === profile.uid || p.id === profile.id);
    if (existingIdx !== -1) {
      seekersData.splice(existingIdx, 1);
    }
    seekersData.unshift(profile);
  }
}
syncRegisteredProfileIntoDatabase();

// 2. Ripple Click Effect
document.addEventListener('click', (e) => {
  const ripple = document.createElement('div');
  ripple.className = 'dynamic-ripple';
  ripple.style.left = `${e.clientX}px`;
  ripple.style.top = `${e.clientY}px`;
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

function hardRefreshPage() {
  window.location.reload();
}

function navigateBack() {
  const activeModals = document.querySelectorAll('.modal-overlay.active');
  if (activeModals.length > 0) {
    activeModals.forEach(m => {
      m.classList.remove('active');
      m.style.display = 'none';
    });
    return;
  }
  const search = document.getElementById('searchInput');
  if (search && search.value.trim() !== '') {
    search.value = '';
    renderProfiles();
    return;
  }
  if (typeof isFavoritesModeActive !== 'undefined' && isFavoritesModeActive) {
    isFavoritesModeActive = false;
    const btn = document.getElementById('btnShowFavorites');
    if (btn) btn.classList.remove('active');
    renderProfiles();
    return;
  }
  if (typeof activeSubFilter !== 'undefined' && activeSubFilter !== 'All') {
    activeSubFilter = 'All';
    updateSubFilterUI();
    renderProfiles();
    return;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ================= 3. FAVORITES MANAGEMENT & INSTANT COUNTER SYNC =================
let favoritesStorage = [];
try {
  favoritesStorage = JSON.parse(localStorage.getItem('jobconnect_favs') || '[]');
  if (!Array.isArray(favoritesStorage)) favoritesStorage = [];
} catch (e) {
  favoritesStorage = [];
}

let isFavoritesModeActive = false;

function updateFavoritesBadge() {
  const badge = document.getElementById('favCount');
  if (badge) {
    badge.textContent = favoritesStorage.length;
  }
}
updateFavoritesBadge();

// Real-Time Increment/Decrement on Bookmark Toggle
window.toggleFavorite = function(profileId) {
  const idStr = String(profileId);
    const index = favoritesStorage.findIndex(id => String(id) === idStr);
  if (index > -1) {
    // Already in favorites -> Remove it (Counter Decreases)
    favoritesStorage.splice(index, 1);
  } else {
    // Add to favorites (Counter Increases)
    favoritesStorage.push(idStr);
  }

  // Update in localStorage
  localStorage.setItem('jobconnect_favs', JSON.stringify(favoritesStorage));
  
  // Update Navbar Badge instantly
  updateFavoritesBadge();

  // Re-render profiles to reflect heart color and grid state
  renderProfiles();
};

window.toggleFavoritesView = function() {
  isFavoritesModeActive = !isFavoritesModeActive;
  const btn = document.getElementById('btnShowFavorites');
  if (btn) {
    if (isFavoritesModeActive) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  }
  renderProfiles();
};

// ================= 4. WORKING HAAZIRI KHATA DAILY LEDGER =================
const khataModal = document.getElementById('khataModal');

window.openKhataModal = function() {
  // Close any overlapping modals
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.classList.remove('active');
    m.style.display = 'none';
  });

  if (khataModal) {
    khataModal.style.zIndex = "999999";
    khataModal.style.display = "flex";
    khataModal.classList.add('active');
  }
};

window.closeKhataModal = function() {
  if (khataModal) {
    khataModal.classList.remove('active');
    khataModal.style.display = 'none';
  }
};

window.exportKhataWhatsApp = function() {
  const days = document.getElementById('khataDaysCount') ? document.getElementById('khataDaysCount').textContent : "6 Days";
  const adv = document.getElementById('khataAdvanceVal') ? document.getElementById('khataAdvanceVal').textContent : "₹1,500";
  const bal = document.getElementById('khataBalanceVal') ? document.getElementById('khataBalanceVal').textContent : "₹4,200";

  const msg = `*JobConnect Haaziri Khata Statement*\nWorker: Azam Beg A (UID: 00183)\nShifts Worked: ${days}\nAdvance Cash (पेशगी): ${adv}\nNet Balance Payable: ${bal}\nStatus: Verified Settlement`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
};

// ================= 5. WORKING EDIT PROFILE & REAL PHOTO UPLOAD =================
window.openOwnerEditModal = function() {
  directOpenEditModal();
};

window.directOpenEditModal = function() {
  const myProfile = getMyStoredProfile();

  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.classList.remove('active');
    m.style.display = 'none';
  });

  const editName = document.getElementById('editName');
  const editSkill = document.getElementById('editSkill');
  const editPhone = document.getElementById('editPhone');
  const editWage = document.getElementById('editWage');
  const editLocation = document.getElementById('editLocation');
  const editDesc = document.getElementById('editDesc');
  const editBlood = document.getElementById('editBlood');
  const editEmergencyPhone = document.getElementById('editEmergencyPhone');
  const previewImg = document.getElementById('editPhotoPreviewImg');

  if (editName) editName.value = myProfile.name || "Azam Beg A";
  if (editSkill) editSkill.value = myProfile.role || "Developer";
  if (editPhone) editPhone.value = (myProfile.phone || "").replace(/[^0-9]/g, '');
  if (editWage) editWage.value = myProfile.pay || "950/Day";
  if (editLocation) editLocation.value = `${myProfile.taluk || "Shikaripura"}, ${myProfile.district || "Shivamogga"}`;
  if (editDesc) editDesc.value = myProfile.desc || "";
  if (editBlood) editBlood.value = myProfile.blood || "AB+";
  if (editEmergencyPhone) editEmergencyPhone.value = (myProfile.emergContact || "").replace(/[^0-9]/g, '');

  currentUploadedPhoto = myProfile.photo || defaultMyProfile.photo;
  if (previewImg) {
    previewImg.src = currentUploadedPhoto;
  }

  const editModal = document.getElementById('editProfileModal');
  if (editModal) {
    editModal.style.zIndex = "999999";
    editModal.style.display = "flex";
    editModal.classList.add('active');
  }
};

window.closeEditProfileModal = function() {
  const editModal = document.getElementById('editProfileModal');
  if (editModal) {
    editModal.classList.remove('active');
    editModal.style.display = 'none';
  }
};

window.previewUserPhoto = function(inputEl) {
  if (inputEl && inputEl.files && inputEl.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      currentUploadedPhoto = e.target.result;
      const previewImg = document.getElementById('editPhotoPreviewImg');
      if (previewImg) {
        previewImg.src = currentUploadedPhoto;
      }
    };
    reader.readAsDataURL(inputEl.files[0]);
  }
};

window.saveOwnerEditedProfile = function() {
  const myProfile = getMyStoredProfile();

  const newName = document.getElementById('editName').value.trim();
  const newSkill = document.getElementById('editSkill').value.trim();
  const newPhone = document.getElementById('editPhone').value.trim();
  const newWage = document.getElementById('editWage').value.trim();
  const newLocation = document.getElementById('editLocation').value.trim();
  const newDesc = document.getElementById('editDesc').value.trim();
  const newBlood = document.getElementById('editBlood').value;
  const newEmerg = document.getElementById('editEmergencyPhone').value.trim();

  if (!newName || !newSkill || !newPhone) {
    alert("Name, Role aur Phone khali nahi ho sakte!");
    return;
  }

  const parts = newLocation.split(',');
  myProfile.name = newName;
  myProfile.role = newSkill;
  myProfile.phone = `+91 ${newPhone}`;
  myProfile.pay = newWage || "950/Day";
  myProfile.taluk = parts[0] ? parts[0].trim() : "Shikaripura";
  myProfile.district = parts[1] ? parts[1].trim() : "Shivamogga";
  myProfile.desc = newDesc;
  myProfile.blood = newBlood;
  myProfile.emergContact = `+91 ${newEmerg} (Family)`;

  if (currentUploadedPhoto) {
    myProfile.photo = currentUploadedPhoto;
  }

  localStorage.setItem('jobconnect_my_profile', JSON.stringify(myProfile));
  syncRegisteredProfileIntoDatabase();

  closeEditProfileModal();
  renderProfiles();
  
  openUserDashboardModal();
  alert(`Profile & Photo updated successfully for UID: ${myProfile.uid}!`);
};

// ================= 6. DASHBOARD & BIO MODAL DISPLAY =================
window.openUserDashboardModal = function() {
  const myProfile = getMyStoredProfile();
  
  const dName = document.getElementById('dashUserName');
  const dUid = document.getElementById('dashUserUid');
  const dRole = document.getElementById('dashUserRole');
  const dPhone = document.getElementById('dashUserPhone');
  const dLoc = document.getElementById('dashUserLoc');
  const dWage = document.getElementById('dashUserWage');
  const dBlood = document.getElementById('dashUserBlood');
  const dAvatar = document.getElementById('dashUserAvatarImg');

  if (dName) dName.textContent = myProfile.name;
  if (dUid) dUid.textContent = `UID: ${myProfile.uid}`;
  if (dRole) dRole.textContent = myProfile.role;
  if (dPhone) dPhone.textContent = myProfile.phone;
  if (dLoc) dLoc.textContent = `${myProfile.taluk}, ${myProfile.district}`;
  if (dWage) dWage.textContent = myProfile.pay;
  if (dBlood) dBlood.textContent = myProfile.blood;

  if (dAvatar) {
    dAvatar.src = myProfile.photo || defaultMyProfile.photo;
  }

  const dashModal = document.getElementById('userDashboardModal');
  if (dashModal) {
    dashModal.style.display = 'flex';
    dashModal.classList.add('active');
  }
};

window.closeUserDashboardModal = function() {
  const dashModal = document.getElementById('userDashboardModal');
  if (dashModal) {
    dashModal.classList.remove('active');
    dashModal.style.display = 'none';
  }
};

window.viewMyLiveCard = function() {
  const myProfile = getMyStoredProfile();
  closeUserDashboardModal();
  openBioModal(myProfile.id);
};

let activeSelectedProfile = null;
const bioModal = document.getElementById('bioModal');

window.openBioModal = function(profileId) {
  syncRegisteredProfileIntoDatabase();
  const all = [...seekersData, ...employersData, ...educatorsData];
  const matched = all.find(p => p.id === profileId || p.uid === profileId);
  if (!matched) return;
  activeSelectedProfile = matched;

  const mPhoto = document.getElementById('modalPhotoImg');
  if (mPhoto) {
    mPhoto.src = matched.photo;
  }

  document.getElementById('modalName').textContent = matched.name;
  document.getElementById('modalUidBadge').innerHTML = `<i class="fa-solid fa-id-badge"></i> UID: ${matched.uid}`;
  document.getElementById('modalSub').textContent = matched.role;
  document.getElementById('modalLocation').innerHTML = `<i class="fa-solid fa-location-dot" style="color: var(--accent);"></i> ${matched.taluk}, ${matched.district}, ${matched.state}`;
  document.getElementById('modalDesc').textContent = matched.desc;
  document.getElementById('mBlood').textContent = matched.blood;
  document.getElementById('mEmergContact').textContent = matched.emergContact;

  document.getElementById('btnPhoneCall').href = `tel:${matched.phone.replace(/[^0-9]/g, '')}`;

  const qrBox = document.getElementById('qrcode');
  if (qrBox) {
    qrBox.innerHTML = '';
    new QRCode(qrBox, {
      text: `JobConnect Verified | UID: ${matched.uid} | Name: ${matched.name} | Phone: ${matched.phone} | Blood: ${matched.blood}`,
      width: 110,
      height: 110
    });
  }

  const myProfile = getMyStoredProfile();
  const editBtn = document.getElementById('btnOwnerEditAction');
  if (editBtn) {
    if (myProfile && (myProfile.uid === matched.uid || myProfile.id === matched.id)) {
      editBtn.style.display = 'inline-flex';
    } else {
      editBtn.style.display = 'none';
    }
  }

  if (bioModal) {
    bioModal.style.display = 'flex';
    bioModal.classList.add('active');
  }
};

window.closeBioModal = function() {
  if (bioModal) {
    bioModal.classList.remove('active');
    bioModal.style.display = 'none';
  }
};

// ================= 7. SEARCH & PROFILE RENDERING =================
window.triggerMainSearch = function() {
  renderProfiles();
};

function renderProfiles() {
  const cardsGrid = document.getElementById('cardsGrid');
  const searchInput = document.getElementById('searchInput');
  const showingCount = document.getElementById('showingCount');
  const lblActiveLocation = document.getElementById('lblActiveLocation');

  syncRegisteredProfileIntoDatabase();

  const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : "";

  // Direct numeric match for UID 00183
  if (/^\d{1,5}$/.test(searchQuery)) {
    const padded = searchQuery.padStart(5, '0');
    const all = [...seekersData, ...employersData, ...educatorsData];
    const match = all.find(p => p.uid === padded);

    if (match) {
      cardsGrid.innerHTML = generateCardHTML(match);
      if (showingCount) showingCount.textContent = `1 (UID: ${match.uid})`;
      if (lblActiveLocation) lblActiveLocation.innerHTML = `<span style="color:var(--blue);">Found: ${match.name} (UID: ${match.uid})</span>`;
      return;
    }
  }

  let activeDataset = seekersData;
  if (currentMainTab === 'employers') activeDataset = employersData;
  if (currentMainTab === 'educators') activeDataset = educatorsData;

  let filtered = activeDataset.filter(profile => {
    // Favorites filtering rule
    if (isFavoritesModeActive && !favoritesStorage.includes(profile.id)) return false;

    const matchesSearch = !searchQuery || 
      profile.name.toLowerCase().includes(searchQuery) ||
      profile.uid.toLowerCase().includes(searchQuery) ||
      profile.role.toLowerCase().includes(searchQuery) ||
      profile.taluk.toLowerCase().includes(searchQuery) ||
      profile.district.toLowerCase().includes(searchQuery);

    const matchesSubFilter = (activeSubFilter === 'All') || (profile.category === activeSubFilter);
    return matchesSearch && matchesSubFilter;
  });

  if (showingCount) showingCount.textContent = filtered.length;
  if (cardsGrid) cardsGrid.innerHTML = filtered.map(p => generateCardHTML(p)).join('');
}

function generateCardHTML(p) {
  const isBookmarked = favoritesStorage.includes(p.id);

  return `
    <div class="profile-card olx-profile-card" id="card_${p.id}" onclick="if(!event.target.closest('.card-fav-btn')) openBioModal('${p.id}')">
      <!-- 1. Left Side: Square Photo -->
      <img src="${p.photo}" alt="${p.name}" class="worker-avatar-photo" 
           style="width: 75px; height: 75px; min-width: 75px; border-radius: 10px; object-fit: cover; border: 2px solid #f59e0b;" />

      <!-- 2. Middle: Name, Profession, Location -->
      <div style="flex: 1; display: flex; flex-direction: column; gap: 3px; overflow: hidden; text-align: left; padding-right: 25px;">
        <h3 style="font-size: 15px; font-weight: 700; color: #ffffff; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          ${p.name}
        </h3>
        <div style="font-size: 12px; font-weight: 600; color: #f59e0b; margin: 0;">
          ${p.role}
        </div>
        <div style="font-size: 11px; color: #94a3b8; display: flex; align-items: center; gap: 4px; margin-top: 2px;">
          <i class="fa-solid fa-location-dot" style="color: #0ea5e9;"></i> ${p.taluk || ''}, ${p.district || ''}
        </div>
      </div>

      <!-- 3. Right Side Top: Favorites Heart Button -->
      <button class="card-fav-btn ${isBookmarked ? 'active' : ''}" 
              onclick="event.stopPropagation(); toggleFavorite('${p.id}')" 
              style="position: absolute; top: 10px; right: 10px; background: transparent; border: none; font-size: 20px; color: ${isBookmarked ? '#ef4444' : '#94a3b8'}; cursor: pointer; padding: 4px;">
        <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-heart"></i>
      </button>
    </div>
  `;
}

const searchInputEl = document.getElementById('searchInput');
if (searchInputEl) {
  searchInputEl.addEventListener('input', renderProfiles);
}

// ================= 8. TABS & FILTERS =================
let currentMainTab = 'seekers';
let activeSubFilter = 'All';

window.switchMainTab = function(tabKey) {
  currentMainTab = tabKey;
  activeSubFilter = 'All';

  const tEmp = document.getElementById('tabEmployers');
  const tSeek = document.getElementById('tabSeekers');
  const tEdu = document.getElementById('tabEducators');

  if (tEmp) tEmp.classList.remove('active');
  if (tSeek) tSeek.classList.remove('active');
  if (tEdu) tEdu.classList.remove('active');

  if (tabKey === 'employers' && tEmp) tEmp.classList.add('active');
  if (tabKey === 'seekers' && tSeek) tSeek.classList.add('active');
  if (tabKey === 'educators' && tEdu) tEdu.classList.add('active');

  updateSubFilterUI();
  renderProfiles();
};

const employerFilterCategories = ["All", "Construction & Builders", "Retail & Supermarkets"];
const seekerFilterCategories = ["All", "Masons (Mistris)", "Carpenters", "Electricians & Plumbers", "Degree Holders"];
const educatorFilterCategories = ["All", "Teachers & Lecturers", "College Professors"];

function updateSubFilterUI() {
  const subFiltersBar = document.getElementById('subFiltersBar');
  if (!subFiltersBar) return;
  let activeFilters = seekerFilterCategories;
  if (currentMainTab === 'employers') activeFilters = employerFilterCategories;
  if (currentMainTab === 'educators') activeFilters = educatorFilterCategories;

  subFiltersBar.innerHTML = activeFilters.map(item => `
    <button class="sub-btn ${activeSubFilter === item ? 'active' : ''}" onclick="setSubFilter('${item}')">${item}</button>
  `).join('');
}

window.setSubFilter = function(catName) {
  activeSubFilter = catName;
  updateSubFilterUI();
  renderProfiles();
};

window.handlePillClick = function(keyword) {
  if (keyword === 'Teacher' || keyword === 'Professor') {
    switchMainTab('educators');
    activeSubFilter = keyword === 'Professor' ? 'College Professors' : 'Teachers & Lecturers';
  } else if (keyword === 'Carpenter' || keyword === 'Mason' || keyword === 'Electrician' || keyword === 'Degree' || keyword === 'Tally') {
    switchMainTab('seekers');
    if (keyword === 'Carpenter') activeSubFilter = 'Carpenters';
    else if (keyword === 'Mason') activeSubFilter = 'Masons (Mistris)';
    else if (keyword === 'Electrician') activeSubFilter = 'Electricians & Plumbers';
    else if (keyword === 'Degree' || keyword === 'Tally') activeSubFilter = 'Degree Holders';
  } else {
    switchMainTab('employers');
    if (keyword === 'Construction') activeSubFilter = 'Construction & Builders';
    else if (keyword === 'Supermarket') activeSubFilter = 'Retail & Supermarkets';
  }

  const sInput = document.getElementById('searchInput');
  if (sInput) sInput.value = '';
  updateSubFilterUI();
  renderProfiles();
};

window.resetFilters = function() {
  const sInput = document.getElementById('searchInput');
  if (sInput) sInput.value = '';
  activeSubFilter = 'All';
  isFavoritesModeActive = false;
  const btn = document.getElementById('btnShowFavorites');
  if (btn) btn.classList.remove('active');
  updateSubFilterUI();
  renderProfiles();
};

window.resetFiltersAndHome = function() {
  resetFilters();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ================= 9. GPS & LOCATION CONTROLS =================
const locationModal = document.getElementById('locationModal');
const stateSelect = document.getElementById('stateSelect');
const districtSelect = document.getElementById('districtSelect');
const talukSelect = document.getElementById('talukSelect');

window.openLocationModal = function() {
  if (locationModal) {
    locationModal.style.display = 'flex';
    locationModal.classList.add('active');
  }
};
window.closeLocationModal = function() {
  if (locationModal) {
    locationModal.classList.remove('active');
    locationModal.style.display = 'none';
  }
};

window.syncAlphabeticalDistricts = function() {
  if (!stateSelect || !districtSelect) return;
  const selectedState = stateSelect.value;
  districtSelect.innerHTML = '';

  if (typeof locationData !== 'undefined' && locationData[selectedState]) {
    const rawDistricts = Object.keys(locationData[selectedState]);
    const withoutAll = rawDistricts.filter(d => d !== "All Districts").sort((a, b) => a.localeCompare(b));
    const sortedDistricts = ["All Districts", ...withoutAll];

    sortedDistricts.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d;
      districtSelect.appendChild(opt);
    });
  }
  syncAlphabeticalTaluks();
};

window.syncAlphabeticalTaluks = function() {
  if (!stateSelect || !districtSelect || !talukSelect) return;
  const selectedState = stateSelect.value;
  const selectedDist = districtSelect.value;
  talukSelect.innerHTML = '';

  if (typeof locationData !== 'undefined' && locationData[selectedState] && locationData[selectedState][selectedDist]) {
    const rawTaluks = locationData[selectedState][selectedDist];
    const withoutAll = rawTaluks.filter(t => t !== "All Areas" && t !== "All Taluks").sort((a, b) => a.localeCompare(b));
    const sortedTaluks = ["All Areas", ...withoutAll];

    sortedTaluks.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      talukSelect.appendChild(opt);
    });
  }
};

window.applyLocationModal = function() {
  const st = stateSelect.value;
  const dist = districtSelect.value;
  const taluk = talukSelect.value;
  const label = `${taluk && taluk !== 'All Areas' ? taluk + ', ' : ''}${dist && dist !== 'All Districts' ? dist : st}`;
  
  document.getElementById('txtTopLocationBtn').textContent = label;
  document.getElementById('lblActiveLocation').textContent = `${label}, India`;
  closeLocationModal();
  renderProfiles();
};

window.detectLiveIndiaGps = async function() {
  const topBtn = document.getElementById('txtTopLocationBtn');
  const lblLoc = document.getElementById('lblActiveLocation');
  const modalBtn = document.getElementById('btnGpsTrigger');

  if (!navigator.geolocation) {
    alert("GPS not supported.");
    return;
  }

  if (modalBtn) modalBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Contacting GPS Satellites...`;
  if (topBtn) topBtn.textContent = "Detecting GPS...";

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`);
      const data = await res.json();
      const addr = data.address || {};

      const townOrVillage = addr.suburb || addr.village || addr.town || addr.city_district || addr.city || "Shikaripura";
      const district = addr.state_district || addr.county || addr.district || "Shivamogga";
      const state = addr.state || "Karnataka";

      const formattedLabel = `${townOrVillage}, ${district}`;
      const fullLabel = `${townOrVillage}, ${district}, ${state}`;

      if (topBtn) topBtn.textContent = formattedLabel;
      if (lblLoc) lblLoc.textContent = fullLabel;
      if (modalBtn) modalBtn.innerHTML = `<i class="fa-solid fa-check"></i> Found: ${formattedLabel}`;

      setTimeout(() => {
        closeLocationModal();
        renderProfiles();
      }, 600);

      alert(`Real GPS Detected!\nLocation: ${fullLabel}`);
    } catch (err) {
      if (topBtn) topBtn.textContent = `GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
      closeLocationModal();
      renderProfiles();
    }
  }, (err) => {
    alert("Please allow location permissions to use Live GPS.");
    if (modalBtn) modalBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Fetch My Real Live GPS Location Now`;
    if (topBtn) topBtn.textContent = "Karnataka, Shivamogga";
  }, { enableHighAccuracy: true, timeout: 12000 });
};

// ================= 10. DEGREE GUIDANCE, REGISTRATION & MISC =================

const guidanceModal = document.getElementById('guidanceModal');
window.openDegreeGuidanceModal = function() {
  if (guidanceModal) {
    guidanceModal.style.display = 'flex';
    guidanceModal.classList.add('active');
  }
  loadDegreeGuidance('BE_CIVIL', null);
};
window.closeDegreeGuidanceModal = function() {
  if (guidanceModal) {
    guidanceModal.classList.remove('active');
    guidanceModal.style.display = 'none';
  }
};

window.loadDegreeGuidance = function(degreeKey, btnElement) {
  if (typeof degreeGuidanceMap === 'undefined') return;
  const data = degreeGuidanceMap[degreeKey];
  if (!data) return;

  document.querySelectorAll('.deg-tab-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-deg') === degreeKey) btn.classList.add('active');
  });

  const selectEl = document.getElementById('guidanceModalDegreeSelect');
  if (selectEl) selectEl.value = degreeKey;

  const contentHTML = `
    <div style="border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 12px; margin-bottom: 14px;">
      <h3 style="font-size: 20px; color: #fff; margin-bottom: 4px;">${data.title}</h3>
      <p style="color: var(--accent); font-weight: 600; font-size: 13px;">${data.tagline}</p>
    </div>

    <div class="guidance-grid-3col">
      <div class="guidance-pillar-card">
        <h4><i class="fa-solid fa-briefcase"></i> Top Private Job Roles</h4>
        <ul>${data.roles.map(r => `<li>${r}</li>`).join('')}</ul>
      </div>

      <div class="guidance-pillar-card">
        <h4><i class="fa-solid fa-landmark"></i> Government & PSU Exams</h4>
        <ul>${data.govt.map(g => `<li>${g}</li>`).join('')}</ul>
      </div>

      <div class="guidance-pillar-card">
        <h4><i class="fa-solid fa-shop"></i> Business & Self-Employment</h4>
        <ul>${data.business.map(b => `<li>${b}</li>`).join('')}</ul>
      </div>
    </div>

    <div class="guidance-salary-box">
      <i class="fa-solid fa-indian-rupee-sign"></i> <strong>Expected Industry Salary Bracket:</strong> ${data.salary}
    </div>
  `;

  const modalPanel = document.getElementById('modalGuidanceOutput');
  const onPagePanel = document.getElementById('guidanceDisplayPanel');
  if (modalPanel) modalPanel.innerHTML = contentHTML;
  if (onPagePanel) onPagePanel.innerHTML = contentHTML;
};

// Registration
const regModal = document.getElementById('regModal');
window.openRegisterModal = function() { 
  if (regModal) {
    regModal.style.display = 'flex';
    regModal.classList.add('active');
  }
};
window.closeRegisterModal = function() { 
  if (regModal) {
    regModal.classList.remove('active');
    regModal.style.display = 'none';
  }
};

let chosenRegRole = 'seeker';
window.selectRegRole = function(roleType) {
  chosenRegRole = roleType;
  const btnSeeker = document.getElementById('btnRoleSeeker');
  const btnEmployer = document.getElementById('btnRoleEmployer');
  const btnFaculty = document.getElementById('btnRoleFaculty');

  if (btnSeeker) btnSeeker.style.borderColor = roleType === 'seeker' ? 'var(--accent)' : 'var(--border)';
  if (btnEmployer) btnEmployer.style.borderColor = roleType === 'employer' ? 'var(--accent)' : 'var(--border)';
  if (btnFaculty) btnFaculty.style.borderColor = roleType === 'faculty' ? 'var(--accent)' : 'var(--border)';
};

window.saveRegistrationAndShowProfile = function() {
  const name = document.getElementById('regName').value.trim();
  const skill = document.getElementById('regSkill').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const wage = document.getElementById('regWage').value.trim() || '₹950 / Day';
  const location = document.getElementById('regLocation').value.trim() || 'Shikaripura, Shivamogga';
  const desc = document.getElementById('regDesc').value.trim() || 'Verified candidate.';
  const blood = document.getElementById('regBlood').value;
  const emergPhone = document.getElementById('regEmergencyPhone').value.trim() || phone;

  if (!name || !skill || !phone) {
    alert('Please enter Name, Role/Skill, and Mobile number.');
    return;
  }

  const assignedNumericUid = "00183";
  const parts = location.split(',');
  const taluk = parts[0] ? parts[0].trim() : 'Shikaripura';
  const dist = parts[1] ? parts[1].trim() : 'Shivamogga';

  const newRealProfile = {
    id: `real_user_${assignedNumericUid}`,
    uid: assignedNumericUid,
    photo: defaultMyProfile.photo,
    name: name,
    category: chosenRegRole === 'faculty' ? 'Teachers & Lecturers' : (chosenRegRole === 'employer' ? 'Construction & Builders' : 'Degree Holders'),
    role: skill,
    state: "Karnataka",
    district: dist,
    taluk: taluk,
    pay: wage,
    blood: blood,
    emergContact: `+91 ${emergPhone} (Family)`,
    rating: "5.0",
    reviews: 1,
    desc: desc,
    phone: `+91 ${phone}`
  };

  localStorage.setItem('jobconnect_my_profile', JSON.stringify(newRealProfile));
  syncRegisteredProfileIntoDatabase();

  closeRegisterModal();
  renderProfiles();
  openBioModal(newRealProfile.id);
  alert(`Registration Successful!\nWelcome, ${name}.\nYour Permanent UID is: ${assignedNumericUid}`);

  // Backend database me save karne ke liye
  fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newRealProfile)
  })
  .then(res => res.json())
  .then(data => {
    console.log("Real user backend DB me save ho gaya:", data);
  })
  .catch(err => console.error("Database save failed:", err));
};

// Backend Database se Real Users load karne ka function
async function loadRealUsersFromBackend() {
  try {
    const res = await fetch('/api/users');
    const liveUsers = await res.json();
    
    if (Array.isArray(liveUsers) && liveUsers.length > 0) {
      liveUsers.forEach(realUser => {
        const exists = seekersData.some(p => p.uid === realUser.uid || p.id === realUser.id);
        if (!exists) {
          seekersData.unshift(realUser);
        }
      });
      if (typeof renderProfiles === 'function') {
        renderProfiles();
      }
    }
  } catch (err) {
    console.warn("Backend se live users load nahi ho sake:", err);
  }
}

// Page khulte hi database se real users fetch karo
document.addEventListener('DOMContentLoaded', loadRealUsersFromBackend);

// Utilities
const reportModal = document.getElementById('reportModal');
window.triggerReportModal = function() {
  if (!activeSelectedProfile) return;
  document.getElementById('reportTargetLabel').textContent = `Reporting UID: ${activeSelectedProfile.uid} (${activeSelectedProfile.name})`;
  if (reportModal) reportModal.classList.add('active');
};
window.closeReportModal = function() {
  if (reportModal) reportModal.classList.remove('active');
};
window.submitProfileReport = function() {
  alert("Report submitted successfully.");
  closeReportModal();
};
// Blocked users list nikalne ka helper
function getBlockedUsers() {
    return JSON.parse(localStorage.getItem('jobconnect_blocked_users') || '[]');
}

window.quickSelectLocation = function(cityName, stateName) {
  document.getElementById('txtTopLocationBtn').textContent = `${cityName}, ${stateName}`;
  document.getElementById('lblActiveLocation').textContent = `${cityName}, ${stateName}`;
  renderProfiles();
  window.scrollTo({ top: document.querySelector('.main-search-card').offsetTop - 85, behavior: 'smooth' });
};

// Modal Backdrop Click
window.addEventListener('click', (e) => {
  if (e.target === bioModal) closeBioModal();
  if (e.target === locationModal) closeLocationModal();
  if (e.target === regModal) closeRegisterModal();
  if (e.target === reportModal) closeReportModal();
  if (e.target === guidanceModal) closeDegreeGuidanceModal();
  if (e.target === khataModal) closeKhataModal();
  if (e.target === document.getElementById('userDashboardModal')) closeUserDashboardModal();
  if (e.target === document.getElementById('editProfileModal')) closeEditProfileModal();
});

// Ambient Particles Animation Loop
const ambientCanvas = document.getElementById('ambientCanvas');
if (ambientCanvas) {
  const ambientCtx = ambientCanvas.getContext('2d');
  let particleNodes = [];

  function resizeAmbientCanvas() {
    ambientCanvas.width = window.innerWidth;
    ambientCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeAmbientCanvas);
  resizeAmbientCanvas();

  for (let i = 0; i < 60; i++) {
    particleNodes.push({
      x: Math.random() * ambientCanvas.width,
      y: Math.random() * ambientCanvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 2.5 + 1.2
    });
  }

  function runAmbientAnimation() {
    ambientCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
    for (let i = 0; i < particleNodes.length; i++) {
      let p = particleNodes[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = ambientCanvas.width;
      if (p.x > ambientCanvas.width) p.x = 0;
      if (p.y < 0) p.y = ambientCanvas.height;
      if (p.y > ambientCanvas.height) p.y = 0;

      ambientCtx.fillStyle = "rgba(245, 158, 11, 0.45)";
      ambientCtx.beginPath();
      ambientCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ambientCtx.fill();
    }
    requestAnimationFrame(runAmbientAnimation);
  }
  runAmbientAnimation();
}

// Initial Run
updateSubFilterUI();
renderProfiles();


// FINAL BLOCK / UNBLOCK & SETTINGS SYNC CONTROLLER


// 1. Current Active Profile se UID extract karna
function getActiveBioUidClean() {
  const badge = document.getElementById('modalUidBadge');
  if (badge && badge.innerText) {
    const match = badge.innerText.match(/\d+/);
    if (match) return match[0].padStart(5, '0');
  }
  const modalText = document.body.innerText;
  const match = modalText.match(/UID:\s*(\d{4,6})/i);
  if (match && match[1]) {
    return match[1].padStart(5, '0');
  }
  if (typeof currentProfileUid !== 'undefined' && currentProfileUid) {
    return String(currentProfileUid).padStart(5, '0');
  }
  return '';
}

// 2. Storage Helper (Settings aur Modal dono ek hi storage use karein)
function getCleanBlockedList() {
  if (typeof getStoredBlockedUids === 'function') {
    const res = getStoredBlockedUids();
    if (Array.isArray(res) && res.length) return res.map(id => String(id).trim());
  }
  try {
    const raw = localStorage.getItem('jobconnect_blocked_uids') || '[]';
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(id => String(id).trim()) : [];
  } catch (e) {
    return [];
  }
}

function saveCleanBlockedList(list) {
  const clean = Array.from(new Set(list.map(id => String(id).trim())));
  localStorage.setItem('jobconnect_blocked_uids', JSON.stringify(clean));
  localStorage.setItem('blocked_uids', JSON.stringify(clean)); // backup key
  return clean;
}

// 3. Button ka Visual State update karna (Without Blinking)
window.syncBioBlockButtonUI = function(targetUid) {
  const uid = targetUid || getActiveBioUidClean();
  const btn = document.getElementById('btnSafetyBlock');
  if (!btn || !uid) return;

  const list = getCleanBlockedList();
  const isBlocked = list.includes(String(uid));

  if (isBlocked) {
    btn.innerHTML = '<i class="fa-solid fa-unlock"></i> Unblock';
    btn.style.cssText = 'background: #059669 !important; border-color: #10b981 !important; color: #ffffff !important;';
  } else {
    btn.innerHTML = '<i class="fa-solid fa-ban"></i> Block';
    btn.style.cssText = '';
  }
};

// 4. Main Block / Unblock Trigger
window.triggerBlockUser = function(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  const uid = getActiveBioUidClean();
  if (!uid) {
    alert("UID not found!");
    return;
  }

  let list = getCleanBlockedList();
  const btn = document.getElementById('btnSafetyBlock');
  const index = list.indexOf(String(uid));

  if (index > -1) {
    // UNBLOCK
    list.splice(index, 1);
    saveCleanBlockedList(list);

    // Pehle Button Update karo, alert baad me
    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-ban"></i> Block';
      btn.style.cssText = '';
    }
    alert("User " + uid + " unblocked successfully.");
  } else {
    // BLOCK
    list.push(String(uid));
    saveCleanBlockedList(list);

    // Pehle Button Update karo (Turant Green Unblock dikhe)
    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-unlock"></i> Unblock';
      btn.style.cssText = 'background: #059669 !important; border-color: #10b981 !important; color: #ffffff !important;';
    }
    alert("User " + uid + " blocked successfully.");
  }

  // Double sync
  window.syncBioBlockButtonUI(uid);

  // Settings Block List Refresh
  if (typeof renderBlockedList === 'function') {
    renderBlockedList();
  }
  if (typeof loadBlockedUids === 'function') {
    loadBlockedUids();
  }
};

// 5. Global Click Listeners (Jab bhi modal open ho ya settings khule)
document.addEventListener('click', function(e) {
  // Modal open hote hi button check karein
  if (e.target.closest('[onclick*="Bio"]') || e.target.closest('.worker-card') || e.target.closest('[onclick*="Profile"]') || e.target.closest('.card-action-btn')) {
    setTimeout(window.syncBioBlockButtonUI, 50);
    setTimeout(window.syncBioBlockButtonUI, 180);
    setTimeout(window.syncBioBlockButtonUI, 400); // Agar render delay ho toh bhi override karega
  }

  // Settings khulte hi list auto refresh
  if (e.target.closest('#btnSettings') || e.target.closest('[onclick*="Settings"]') || e.target.closest('.nav-item-settings')) {
    setTimeout(() => {
      if (typeof renderBlockedList === 'function') renderBlockedList();
      if (typeof loadBlockedUids === 'function') loadBlockedUids();
    }, 120);
  }
});


// COMPLETE MESSAGES LIST, DP & DIRECT CHAT REDIRECT SYSTEM


const STORAGE_CHATS_KEY = 'jc_user_conversations';

function getStoredChats() {
  try {
    const data = localStorage.getItem(STORAGE_CHATS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveStoredChats(list) {
  localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(list));
  checkAndUpdateUnreadDot();
}

// 1. Red Notification Dot toggle
window.checkAndUpdateUnreadDot = function() {
  const dot = document.getElementById('msgUnreadDot');
  if (!dot) return;
  const chats = getStoredChats();
  const hasUnread = chats.some(item => item.hasUnreadReply === true);
  dot.style.display = hasUnread ? 'inline-block' : 'none';
};

// 2. Open / Close Modal
window.openMessagesModal = function() {
  const modal = document.getElementById('messagesModal');
  if (modal) {
    modal.style.display = 'flex';
    renderMessagesList();
  }
};

window.closeMessagesModal = function() {
  const modal = document.getElementById('messagesModal');
  if (modal) modal.style.display = 'none';
};

// 3. Render Cards with DP and Clean Name
window.renderMessagesList = function() {
  const container = document.getElementById('messagesListContainer');
  if (!container) return;

  const chats = getStoredChats();

  if (!chats || chats.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: #64748b; padding: 36px 0;">
        <i class="fa-regular fa-comment-dots" style="font-size: 36px; margin-bottom: 10px; color: #475569;"></i>
        <p style="margin: 0; font-size: 14px;">No message history yet.</p>
        <span style="font-size: 12px; color: #64748b;">Profiles par jaakar Chat & Voice se connect karein.</span>
      </div>`;
    return;
  }

  container.innerHTML = chats.map(chat => {
    // Name clean karna (User hatana aur Proper casing)
    let cleanName = String(chat.name || chat.uid).replace(/^User\s*/i, '').replace(/_+/g, ' ').trim();
    cleanName = cleanName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    // DP Image (User photo ya stylized avatar)
    const photoSrc = chat.photo ? chat.photo : `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=0284c7&color=fff&size=100`;

    return `
      <div onclick="onSelectChatProfile('${chat.uid}')" style="display:flex; align-items:center; justify-content:space-between; padding:12px 14px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:12px; cursor:pointer; margin-bottom:8px; transition:0.2s;" onmouseover="this.style.background='rgba(56,189,248,0.08)'" onmouseout="this.style.background='rgba(255,255,255,0.03)'">
        <div style="display:flex; align-items:center; gap:12px;">
          <!-- DP Image -->
          <div style="position:relative; width:44px; height:44px; flex-shrink:0;">
            <img src="${photoSrc}" style="width:44px; height:44px; border-radius:50%; object-fit:cover; border:2px solid rgba(56,189,248,0.4);" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=0284c7&color=fff'">
            ${chat.hasUnreadReply ? '<span style="position:absolute; top:-2px; right:-2px; width:10px; height:10px; background:#ef4444; border-radius:50%; box-shadow:0 0 6px #ef4444;"></span>' : ''}
          </div>
          <div>
            <div style="font-size:14px; font-weight:600; color:#f1f5f9;">${cleanName}</div>
            <div style="font-size:12px; color:#94a3b8; max-width:230px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px;">
              ${chat.lastMessage || 'Message'}
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; position:relative;" onclick="event.stopPropagation();">
          <span style="font-size:11px; color:#64748b; font-weight:500;">${chat.time || ''}</span>
          
          <button type="button" 
                  onclick="event.stopPropagation(); window.toggleChatDropdown(event, '${chat.uid}')" 
                  style="background:transparent; border:none; color:#94a3b8; font-size:20px; cursor:pointer; padding:4px 8px; line-height:1;">
            ⋮
          </button>

          <div id="chat-dropdown-${chat.uid}" 
               class="custom-chat-dropdown" 
               style="display:none; position:absolute; right:0; top:30px; background:#1e293b; border:1px solid #334155; border-radius:6px; box-shadow:0 6px 16px rgba(0,0,0,0.6); z-index:99999; min-width:130px;">
            <button type="button" 
                    onclick="event.stopPropagation(); window.deleteSingleChat(event, '${chat.uid}')" 
                    style="width:100%; padding:10px 12px; background:transparent; border:none; color:#ef4444; font-size:13px; font-weight:600; text-align:left; cursor:pointer; display:flex; align-items:center; gap:6px;">
              🗑️ Delete Chat
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
};

// 4. Har candidate ke card par click karne se usi ki chat khulegi
window.onSelectChatProfile = function(uid) {
  let chats = getStoredChats();
  const target = chats.find(c => String(c.uid) === String(uid));
  
  if (target) {
    target.hasUnreadReply = false;
    saveStoredChats(chats);
  }

  // Messages modal close karein
  closeMessagesModal();

  // Active contact ID switch karein
  window.currentActiveContactId = uid;

  const chatModal = document.getElementById('realChatModal');
  if (chatModal) {
    chatModal.style.display = 'flex';
    chatModal.style.flexDirection = 'column';
  }

  // Header mein Name update karein
  const headerName = document.querySelector('#realChatModal .chat-user-name, #realChatModal h3, #chatHeaderName');
  if (headerName && target) {
    headerName.innerText = target.name;
  }

  // Header mein DP Photo update karein
  const headerAvatar = document.querySelector('#realChatModal .chat-user-avatar, #realChatModal .header-avatar, #realChatModal img');
  if (headerAvatar && target && target.photo) {
    headerAvatar.src = target.photo;
  }

  // Us specific candidate ki chat messages load karein
  const box = document.getElementById('chatMessagesBox') || document.querySelector('.chat-messages-body') || document.querySelector('#chatMessagesList');
  if (box) {
    box.innerHTML = ''; // Pehle purane messages clear karein

    // 1. Agar chatHistories object hai
    if (typeof chatHistories !== 'undefined' && chatHistories[uid]) {
      chatHistories[uid].forEach(m => {
        if (typeof displayMessageDOM === 'function') displayMessageDOM(m);
      });
    } 
    // 2. Agar localStorage se chat history load hoti hai
    else {
      try {
        const storedMsgs = JSON.parse(localStorage.getItem('chat_history_' + uid) || '[]');
        storedMsgs.forEach(m => {
          if (typeof displayMessageDOM === 'function') displayMessageDOM(m);
        });
      } catch (err) {}
    }

    if (typeof loadChatHistoryForContact === 'function') {
      loadChatHistoryForContact(uid);
    }

    box.scrollTop = box.scrollHeight;
  }
};

// 5. Message record helper
window.recordChatContact = function(uid, name, photo, messageText, isIncomingReply = false) {
  if (!uid) return;
  let chats = getStoredChats();
  const existingIdx = chats.findIndex(c => String(c.uid) === String(uid));

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  let cleanName = String(name || uid).replace(/^User\s*/i, '').replace(/_+/g, ' ').trim();

  const chatEntry = {
    uid: String(uid),
    name: cleanName,
    photo: photo || '',
    lastMessage: messageText || 'Message',
    time: timeStr,
    hasUnreadReply: isIncomingReply ? true : false
  };

  if (existingIdx > -1) {
    if (!chatEntry.photo && chats[existingIdx].photo) {
      chatEntry.photo = chats[existingIdx].photo;
    }
    chats.splice(existingIdx, 1);
  }
  chats.unshift(chatEntry);

  saveStoredChats(chats);
};

// Auto check unread status on load
document.addEventListener('DOMContentLoaded', checkAndUpdateUnreadDot);
setTimeout(checkAndUpdateUnreadDot, 500);

// 3 Dots Toggle Function
window.toggleChatDropdown = function(e, uid) {
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  document.querySelectorAll('.custom-chat-dropdown').forEach(d => {
    if (d.id !== 'chat-dropdown-' + uid) d.style.display = 'none';
  });
  const menu = document.getElementById('chat-dropdown-' + uid);
  if (menu) {
    menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
  }
};

// Screen par bahar tap karne se menu band ho jaye
document.addEventListener('click', function() {
  document.querySelectorAll('.custom-chat-dropdown').forEach(d => {
    d.style.display = 'none';
  });
});

// Single Chat Delete Function
window.deleteSingleChat = function(e, uid) {
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }

  if (!confirm("Delete this chat?")) return;

  // 1. Recent chats list se remove karo
  let chats = (typeof getStoredChats === 'function') ? getStoredChats() : [];
  if (!chats || chats.length === 0) {
    chats = JSON.parse(localStorage.getItem('job_connect_recent_chats') || '[]');
  }

  chats = chats.filter(c => String(c.uid) !== String(uid));

  if (typeof saveStoredChats === 'function') {
    saveStoredChats(chats);
  }
  localStorage.setItem('job_connect_recent_chats', JSON.stringify(chats));

  // 2. Us contact ki chat history bhi clear karo
  localStorage.removeItem('chat_history_' + uid);
  if (typeof chatHistories !== 'undefined' && chatHistories[uid]) {
    delete chatHistories[uid];
  }

  // 3. UI list refresh karo
  if (typeof renderMessagesList === 'function') {
    renderMessagesList();
  }
};

// Profile Save hone ke baad modal close aur website par wapas le jaane ke liye:
document.addEventListener('DOMContentLoaded', function() {
  const profileModal = document.getElementById('editProfileModal');
  if (!profileModal) return;

  // Modal ke andar jo Save button hai usko pakadte hain
  const saveBtn = profileModal.querySelector('button[type="submit"], button:last-of-type, .save-btn');
  
  if (saveBtn) {
    saveBtn.addEventListener('click', function() {
      setTimeout(function() {
        // Modal ko close karo taaki website dikhne lage
        profileModal.classList.remove('active');
        profileModal.style.display = 'none';

        // Background scroll enable karo
        document.body.style.overflow = 'auto';
      }, 300);
    });
  }
});

// --- JC SETTINGS: 2-STEP VERIFICATION AUTO SAVE & RESTORE ---
function syncTwoStepSetting() {
  const modal = document.getElementById('jcSettingModal');
  if (!modal) return;

  // Modal ke andar ke saare checkboxes dhoondo
  const checkboxes = modal.querySelectorAll('input[type="checkbox"]');
  
  checkboxes.forEach(cb => {
    // Checkbox ke container me text check karo
    const boxText = cb.closest('div')?.parentElement?.innerText || '';
    
    if (boxText.includes('2-Step') || boxText.includes('Two-Step') || boxText.includes('OTP')) {
      // 1. Saved state load karo
      const savedState = localStorage.getItem('jc_2step_enabled');
      if (savedState !== null) {
        cb.checked = (savedState === 'true');
      }

      // 2. Toggle change hone par localStorage me save karo
      cb.onchange = function() {
        localStorage.setItem('jc_2step_enabled', this.checked ? 'true' : 'false');
      };
    }
  });
}

// 1. Page load hone par sync karo
document.addEventListener('DOMContentLoaded', syncTwoStepSetting);

// 2. Settings modal khulne par sync karo
const settingsObserver = new MutationObserver(() => {
  syncTwoStepSetting();
});
settingsObserver.observe(document.body, { childList: true, subtree: true, attributes: true });

// Mobile Drawer Open & Close Fix
document.addEventListener("DOMContentLoaded", function () {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const closeBtn = document.getElementById("closeSidebarBtn");
  const sidebar = document.querySelector(".jc-pro-sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  function openSidebar() {
    if (sidebar) sidebar.classList.add("active");
    if (overlay) overlay.classList.add("active");
  }

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("active");
    if (overlay) overlay.classList.remove("active");
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      openSidebar();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeSidebar();
    });
  }

  if (overlay) {
    overlay.addEventListener("click", closeSidebar);
  }

  // Mobile back button ya Escape key par close
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSidebar();
  });
});

// Auto-close sidebar when clicking any navigation link/option
document.addEventListener('DOMContentLoaded', () => {
  // Sidebar element aur close button dhundo
  const closeSidebar = () => {
    // 1. Agar close button ka function exist karta hai toh call karo
    if (typeof window.closeSidebar === 'function') {
      window.closeSidebar();
      return;
    }
    // 2. Ya fir sidebar close button click trigger karo
    const closeBtn = document.querySelector('.sidebar-close, #sidebarClose, .sidebar .close-btn, .sidebar button[onclick*="close"]');
    if (closeBtn) {
      closeBtn.click();
      return;
    }
    // 3. Ya fir sidebar container ko hide/slide karo
    const sidebar = document.querySelector('.sidebar, #sidebar, .side-drawer, .nav-drawer, [class*="sidebar"]');
    const overlay = document.querySelector('.sidebar-overlay, .backdrop, #sidebarBackdrop');
    if (sidebar) {
      sidebar.classList.remove('active', 'open', 'show');
      sidebar.style.display = 'none'; // fallback
    }
    if (overlay) overlay.style.display = 'none';
  };

  // Sidebar ke andar ke saare clickable items par hook lagao
  const sidebarLinks = document.querySelectorAll(
    '.sidebar a, .sidebar button, .sidebar .nav-item, .sidebar [onclick], .nav-drawer a, .nav-drawer div[onclick]'
  );

  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      // X (Close) button khud sidebar close karta hai, baaki par chalao
      setTimeout(closeSidebar, 150);
    });
  });
});

// Auto-close sidebar when clicking navigation items
document.addEventListener('DOMContentLoaded', () => {
  const navItems = document.querySelectorAll('.jc-pro-menu a, .jc-sidebar-profile-actions button');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      // 1. Agar close button ka function exist karta hai toh call karo
      if (typeof window.closeSidebar === 'function') {
        window.closeSidebar();
      } else if (typeof window.toggleSidebar === 'function') {
        window.toggleSidebar();
      }
      
      // 2. Fallback: Close button trigger karo ya active class remove karo
      const closeBtn = document.querySelector('.jc-sidebar-close, .sidebar-close, [onclick*="closeSidebar"], [onclick*="toggleSidebar"]');
      if (closeBtn) {
        closeBtn.click();
      } else {
        const sidebar = document.querySelector('.jc-sidebar, #sidebar, [class*="sidebar"]');
        if (sidebar) {
          sidebar.classList.remove('active', 'open', 'show');
        }
      }
    });
  });
});

// ==========================================
// REAL-TIME CHAT EMIT & UI HANDLER
// ==========================================
function sendLiveChatMessage(targetReceiverId, textMsg) {
    if (!textMsg || !textMsg.trim()) return;
    
    const senderId = (typeof defaultMyProfile !== 'undefined' && defaultMyProfile.id) 
        ? defaultMyProfile.id 
        : 'real_user_00183';

    // 1. Socket emit to backend
    if (socket && socket.connected) {
        socket.emit('send_message', {
            receiverId: targetReceiverId || 'real_user_00183',
            content: textMsg.trim(),
            type: 'text'
        });
    }

    // 2. Chat UI me message bubble show karo
    const chatBox = document.getElementById('chatMessages') || document.querySelector('.chat-messages') || document.querySelector('.chat-body');
    if (chatBox) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message sent';
        msgDiv.style.margin = '8px 0';
        msgDiv.style.padding = '8px 12px';
        msgDiv.style.background = '#0084ff';
        msgDiv.style.color = '#fff';
        msgDiv.style.borderRadius = '12px';
        msgDiv.style.alignSelf = 'flex-end';
        msgDiv.style.maxWidth = '70%';
        msgDiv.textContent = textMsg;
        chatBox.appendChild(msgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}

// --- SEND BUTTON & ENTER KEY LISTENER ---
const sendBtn = document.getElementById('chatSendBtn'); 
const chatInput = document.getElementById('chatInput');   

if (sendBtn && chatInput) {
    sendBtn.addEventListener('click', (e) => {
        const messageText = chatInput.value.trim();
        const activeReceiverId = 'real_user_00183'; 

        if (messageText) {
            sendLiveChatMessage(activeReceiverId, messageText);
            chatInput.value = ''; 
        }
    });

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendBtn.click();
        }
    });
}

// Backend Database se Real Users load karne ka function
async function loadRealUsersFromBackend() {
  try {
    const res = await fetch('/api/users');
    const liveUsers = await res.json();
    
    if (Array.isArray(liveUsers) && liveUsers.length > 0) {
      liveUsers.forEach(realUser => {
        // Check karo agar user pehle se list me na ho
        const exists = seekersData.some(p => p.uid === realUser.uid || p.id === realUser.id);
        if (!exists) {
          seekersData.unshift(realUser);
        }
      });
      // Profiles grid refresh karo
      if (typeof renderProfiles === 'function') {
        renderProfiles();
      }
    }
  } catch (err) {
    console.warn("Backend se live users load nahi ho sake (offline mode):", err);
  }
}

// Page load hote hi real users fetch karo
document.addEventListener('DOMContentLoaded', loadRealUsersFromBackend);
