import assert from 'assert';
import fs from 'fs';

console.log('--- STARTING PHASE 9.0 SUPABASE AUTH GATE VERIFICATION ---');

// 1. Verify AdminAuthGate.jsx implementation & guardrails
console.log('\n[TEST 1] Verifying AdminAuthGate.jsx structure & guardrails...');
const gateSrc = fs.readFileSync('src/components/AdminAuthGate.jsx', 'utf8');
assert(gateSrc.includes('IS_PUBLIC_MODE') && gateSrc.includes('IS_ADMIN_MODE'), 'AdminAuthGate checks mode flags');
assert(gateSrc.includes('if (IS_PUBLIC_MODE || !IS_ADMIN_MODE)') && gateSrc.includes('return <>{children}</>'), 'Public mode short-circuits directly to children');
assert(gateSrc.includes('supabase.auth.getSession()'), 'Admin gate checks initial session via getSession');
assert(gateSrc.includes('supabase.auth.onAuthStateChange'), 'Admin gate subscribes to auth state changes');
assert(gateSrc.includes('subscription?.unsubscribe()'), 'Admin gate cleans up auth subscription on unmount');
assert(gateSrc.includes('supabase.auth.signInWithPassword'), 'Admin gate signs in with email + password');
assert(!/sign[\s_-]*up|create\s*account|registrati/i.test(gateSrc), 'No sign-up or create-account UI allowed');
assert(gateSrc.includes('useLanguage()'), 'Login screen supports IT/EN localization');
console.log('  -> AdminAuthGate.jsx checks passed.');

// 2. Verify App.jsx wraps routed UI inside AdminAuthGate
console.log('\n[TEST 2] Verifying App.jsx integration...');
const appSrc = fs.readFileSync('src/App.jsx', 'utf8');
assert(appSrc.includes("import AdminAuthGate from './components/AdminAuthGate';"), 'App imports AdminAuthGate');
assert(appSrc.includes('<AdminAuthGate>') && appSrc.includes('</AdminAuthGate>'), 'App wraps routed app with AdminAuthGate');
const mainSrc = fs.readFileSync('src/main.jsx', 'utf8');
assert(mainSrc.includes('<LanguageProvider>') && mainSrc.indexOf('<LanguageProvider>') < mainSrc.indexOf('<App />'), 'LanguageProvider wraps App so AdminAuthGate sits inside LanguageProvider');
console.log('  -> App.jsx integration passed.');

// 3. Verify Navbar.jsx Sign Out button restricted to IS_ADMIN_MODE
console.log('\n[TEST 3] Verifying Navbar.jsx Sign Out button...');
const navbarSrc = fs.readFileSync('src/components/Navbar.jsx', 'utf8');
assert(navbarSrc.includes('LogOut'), 'Navbar imports LogOut icon');
assert(navbarSrc.includes('supabase.auth.signOut()'), 'Navbar calls supabase.auth.signOut()');
assert(navbarSrc.includes("language === 'it' ? 'Esci' : 'Sign Out'"), 'Navbar Sign Out button is localized IT/EN');
assert(navbarSrc.includes('{isAdmin && (') && navbarSrc.indexOf('handleSignOut') > -1, 'Sign Out restricted to IS_ADMIN_MODE');
console.log('  -> Navbar.jsx Sign Out button checks passed.');

// 4. Verify zero emojis in new file
console.log('\n[TEST 4] Verifying zero emojis in AdminAuthGate.jsx...');
const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
assert(!emojiRegex.test(gateSrc), 'Zero emojis in AdminAuthGate.jsx');
console.log('  -> Zero emojis verified.');

console.log('\nALL PHASE 9.0 AUTH GATE CHECKS PASSED!');
