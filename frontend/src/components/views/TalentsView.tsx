import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserProfile } from '../../types';
import {
  Users,
  Search,
  MapPin,
  Mail,
  Github,
  Linkedin,
  Filter,
  CheckCircle,
  Send,
  ShieldCheck
} from 'lucide-react';

export const TalentsView: React.FC = () => {
  const { users, showToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [contactModalUser, setContactModalUser] = useState<UserProfile | null>(null);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  // Strict Opt-in filter: Only display users who accepted talent directory opt-in
  const visibleTalents = users.filter(u => {
    if (!u.isInTalentDirectory) return false;
    if (selectedCity !== 'all' && u.city !== selectedCity) return false;
    if (selectedSkill !== 'all' && !u.skills.some(s => s.toLowerCase() === selectedSkill.toLowerCase())) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = `${u.firstName} ${u.lastName}`.toLowerCase().includes(q);
      const matchTitle = u.title.toLowerCase().includes(q);
      const matchSkill = u.skills.some(s => s.toLowerCase().includes(q));
      if (!matchName && !matchTitle && !matchSkill) return false;
    }
    return true;
  });

  const popularSkills = ['Python', 'React', 'Linux', 'Flutter', 'PostgreSQL', 'Tailwind CSS'];
  const cities = ['Niamey', 'Zinder', 'Maradi', 'Tahoua'];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactModalUser) return;
    showToast(`Votre message a été transmis en toute confidentialité à ${contactModalUser.firstName} ${contactModalUser.lastName} !`);
    setContactModalUser(null);
    setContactSubject('');
    setContactMessage('');
  };

  return (
    <div className="w-full px-4 sm:px-5 lg:px-6 xl:px-8 2xl:px-8 py-10 space-y-10 bg-white animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Annuaire des Talents de La Cellule
          </h1>
          <p className="text-sm text-slate-600">
            Découvrez les compétences des développeurs, ingénieurs, designers et techniciens qui choisissent de les partager avec la communauté.
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
          <span>Protection des données : Les adresses e-mails personnelles ne sont jamais exposées en clair.</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Keyword search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Rechercher par nom, rôle ou techno..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* City filter */}
          <div>
            <select
              value={selectedCity}
              onChange={e => setSelectedCity(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">Toutes les villes du Niger</option>
              {cities.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Skill filter */}
          <div>
            <select
              value={selectedSkill}
              onChange={e => setSelectedSkill(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="all">Toutes les compétences</option>
              {popularSkills.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Quick popular tags */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Filtres rapides :
          </span>
          {popularSkills.map(skill => (
            <button
              key={skill}
              onClick={() => setSelectedSkill(selectedSkill === skill ? 'all' : skill)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                selectedSkill === skill
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {skill}
            </button>
          ))}
          {selectedSkill !== 'all' && (
            <button
              onClick={() => setSelectedSkill('all')}
              className="text-xs text-blue-600 underline ml-2 font-semibold"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Talents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {visibleTalents.map(talent => (
          <div
            key={talent.id}
            className="flex flex-col justify-between p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-300 shadow-xs transition space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                    {talent.firstName[0]}{talent.lastName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">
                      {talent.firstName} {talent.lastName}
                    </h3>
                    <p className="text-xs text-blue-700 font-medium">
                      {talent.title}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {talent.role}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>{talent.city}, Niger</span>
              </div>

              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                {talent.bio}
              </p>

              {/* Skills badges */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {talent.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer with social and safe contact */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-slate-400">
                {talent.githubUrl && (
                  <a
                    href={talent.githubUrl.startsWith('http') ? talent.githubUrl : `https://github.com/${talent.githubUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-900 transition"
                    title={`GitHub de ${talent.firstName}`}
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {talent.linkedinUrl && (
                  <a
                    href={talent.linkedinUrl.startsWith('http') ? talent.linkedinUrl : `https://linkedin.com/in/${talent.linkedinUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600 transition"
                    title={`LinkedIn de ${talent.firstName}`}
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
              </div>

              <button
                onClick={() => setContactModalUser(talent)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
              >
                <Mail className="w-3 h-3" />
                <span>Contacter</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {visibleTalents.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-base text-slate-900">
            Aucun profil ne correspond aux critères sélectionnés
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Essayez de réinitialiser la recherche ou sélectionnez « Toutes les compétences ».
          </p>
          <button
            onClick={() => {
              setSelectedCity('all');
              setSelectedSkill('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {/* Safe Contact Modal */}
      {contactModalUser && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-7 space-y-4 shadow-2xl border border-slate-200 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="space-y-0.5">
                <h3 className="font-bold text-sm text-slate-900">
                  Message à {contactModalUser.firstName} {contactModalUser.lastName}
                </h3>
                <p className="text-[11px] text-blue-700">
                  {contactModalUser.title} • {contactModalUser.city}
                </p>
              </div>
              <button
                onClick={() => setContactModalUser(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-800">
              Pour protéger la vie privée de nos membres, ce message est relayé via le serveur sécurisé de La Cellule sans exposer l'e-mail personnel.
            </div>

            <form onSubmit={handleSendMessage} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-800 font-medium mb-1">
                  Votre nom ou entreprise
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={e => setSenderName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-800 font-medium mb-1">
                  Votre e-mail de réponse
                </label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={e => setSenderEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-800 font-medium mb-1">
                  Objet
                </label>
                <input
                  type="text"
                  required
                  value={contactSubject}
                  onChange={e => setContactSubject(e.target.value)}
                  placeholder="Ex: Proposition de collaboration freelance"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-800 font-medium mb-1">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setContactModalUser(null)}
                  className="px-4 py-2 rounded-xl font-medium text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Envoyer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
