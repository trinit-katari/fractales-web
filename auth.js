import { auth, db } from './firebase-config.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } 
    from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc, getDoc } 
    from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";


export async function registerUser(email, password, name) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await setDoc(doc(db, "users", user.uid), {
            name: name,
            email: email,
            role: "student", 
            createdAt: new Date()
        });
        return user;
    } catch (error) {
        throw error;
    }
}

export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        throw error;
    }
}

export async function getUserRole(uid) {
    const docSnap = await getDoc(doc(db, "users", uid));
    if (docSnap.exists()) {
        return docSnap.data().role;
    }
    return null;
}

export function logout() {
    return signOut(auth);
}

export function requireAuth(allowedRole) {
    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            window.location.href = "/login.html"; 
            return;
        }
        const role = await getUserRole(user.uid);
        
        
        if (allowedRole && role !== allowedRole && role !== 'admin') {
            alert("Acceso no autorizado para tu perfil.");
            window.location.href = "/index.html";
        }
        
        
        const loader = document.querySelector('.page-loader');
        if(loader) loader.style.display = 'none';
    });
}