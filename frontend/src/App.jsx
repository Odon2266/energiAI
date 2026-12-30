import React, { useState } from 'react';
import { Activity, AlertTriangle, Zap, Thermometer, Calendar, Clock } from 'lucide-react';
import Instructions from './components/Instructions';

const RENDER_API_URL = 'https://energiai-backend-an15.onrender.com';
const LOCAL_API_URL = 'http://127.0.0.1:8000';

const CANDIDATE_API_URLS = [
  import.meta.env.VITE_API_URL,
  RENDER_API_URL,
  LOCAL_API_URL,
]
  .filter(Boolean)
  .map((url) => url.replace(/\/+$/, ''));

const UNIQUE_API_URLS = [...new Set(CANDIDATE_API_URLS)];

async function postApi(endpoint, payload, timeoutMs = 12000) {
  let lastError = null;

  for (const baseUrl of UNIQUE_API_URLS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} sur ${baseUrl}`);
      }

      return await response.json();
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error('Aucune API disponible');
}

function App() {
  const [formData, setFormData] = useState({
    hour: 14,
    day_of_week: 2,
    month: 8,
    is_weekend: 0,
    temperature: "22.5",
    previous_consumption: "210.0"
  });

  const [prediction, setPrediction] = useState(null);
  const [anomaly, setAnomaly] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    // On met simplement à jour l'état visuel tel que tapé par l'utilisateur
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);

    // 1. Nettoyage et conversion stricte juste avant l'envoi
    const tempParsed = parseFloat(String(formData.temperature).replace(',', '.'));
    const consoParsed = parseFloat(String(formData.previous_consumption).replace(',', '.'));

    const payload = {
      hour: parseInt(formData.hour, 10) || 0,
      day_of_week: parseInt(formData.day_of_week, 10) || 0,
      month: parseInt(formData.month, 10) || 0,
      is_weekend: parseInt(formData.is_weekend, 10) || 0,
      temperature: isNaN(tempParsed) ? 0 : tempParsed,
      previous_consumption: isNaN(consoParsed) ? 0 : consoParsed
    };

    try {
      const dataPred = await postApi('/predict', payload);
      setPrediction(dataPred.predicted_kwh);

      const dataAnom = await postApi('/detect-anomaly', payload);
      setAnomaly(dataAnom.is_anomaly);
      setExplanation(dataAnom.explanation);
    } catch (err) {
      console.error(err);
      alert("Erreur de communication avec FastAPI.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 relative overflow-hidden">
      {/* Motif de grille subtil en arrière-plan */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(52, 211, 153, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(52, 211, 153, 0.12) 1px, transparent 1px)',
          backgroundSize: '36px 36px'
        }}
      />
      {/* Halos lumineux ambiants */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl" />

      <div className="relative z-10">
        <header className="max-w-4xl mx-auto mb-8 flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
              <Zap className="w-7 h-7 text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-wider">
              EnergiAI <span className="text-emerald-400 text-sm font-normal">Dashboard</span>
            </h1>
          </div>
          <div className="text-xs bg-slate-900/70 backdrop-blur-md px-3 py-1.5 rounded-full text-emerald-400 border border-emerald-500/30">
            ● API FastAPI
          </div>
        </header>

        <Instructions />

        <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-700/60 shadow-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" /> Données d'entrée
            </h2>

            <form onSubmit={handlePredict} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                  <Clock className="w-3.5 h-3.5" /> Heure (0-23)
                </label>
                <input
                  type="number"
                  name="hour"
                  value={formData.hour}
                  onChange={handleChange}
                  min="0"
                  max="23"
                  className="w-full bg-slate-950/70 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                    <Calendar className="w-3.5 h-3.5" /> Jour (0-6)
                  </label>
                  <input
                    type="number"
                    name="day_of_week"
                    value={formData.day_of_week}
                    onChange={handleChange}
                    min="0"
                    max="6"
                    className="w-full bg-slate-950/70 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400 transition"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Mois (1-12)</label>
                  <input
                    type="number"
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                    min="1"
                    max="12"
                    className="w-full bg-slate-950/70 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Week-end (0/1)</label>
                  <input
                    type="number"
                    name="is_weekend"
                    value={formData.is_weekend}
                    onChange={handleChange}
                    min="0"
                    max="1"
                    className="w-full bg-slate-950/70 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400 transition"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 flex items-center gap-1 mb-1">
                    <Thermometer className="w-3.5 h-3.5" /> Temp. (°C)
                  </label>
                  {/* Passage en type text pour contourner les bugs HTML5 */}
                  <input
                    type="text"
                    inputMode="decimal"
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    className="w-full bg-slate-950/70 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Conso. Précédente (kWh)</label>
                {/* Passage en type text */}
                <input
                  type="text"
                  inputMode="decimal"
                  name="previous_consumption"
                  value={formData.previous_consumption}
                  onChange={handleChange}
                  className="w-full bg-slate-950/70 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 font-semibold text-slate-950 py-3 rounded-lg transition duration-200 mt-2 shadow-lg shadow-emerald-500/25 disabled:opacity-60"
              >
                {loading ? "Analyse..." : "Lancer la prédiction"}
              </button>
            </form>
          </div>

          <div className="flex flex-col justify-between space-y-6">
            {/* Carte prédiction avec onde énergétique SVG intégrée */}
            <div className="relative overflow-hidden bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-700/60 shadow-2xl flex-1 flex flex-col justify-center items-center text-center">
              <svg
                className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-28 opacity-25 text-emerald-400"
                viewBox="0 0 400 100"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,70 C60,20 120,90 190,45 C260,0 320,80 400,30 L400,100 L0,100 Z"
                  fill="currentColor"
                />
              </svg>
              <div className="relative z-10">
                <h3 className="text-sm text-slate-400 uppercase tracking-wider mb-2">
                  Consommation Estimée
                </h3>
                <div className="text-5xl font-extrabold text-emerald-400 drop-shadow">
                  {prediction !== null ? `${prediction} kWh` : "---"}
                </div>
              </div>
            </div>

            <div
              className={`p-6 rounded-2xl border backdrop-blur-md shadow-2xl flex items-start justify-between gap-4 transition ${
                anomaly === null
                  ? 'bg-slate-900/60 border-slate-700/60'
                  : anomaly
                  ? 'bg-rose-950/50 border-rose-500/60 text-rose-200 shadow-rose-900/30'
                  : 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200 shadow-emerald-900/30'
              }`}
            >
              <div>
                <h3 className="text-sm uppercase tracking-wider text-slate-400">
                  Détection d'Anomalie
                </h3>
                <p className="text-lg font-bold mt-1">
                  {anomaly === null ? "Non analysé" : anomaly ? "Alerte : Anomalie !" : "Statut Normal"}
                </p>
                {explanation && (
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {explanation}
                  </p>
                )}
              </div>
              {anomaly !== null && (
                <div className="shrink-0 mt-1">
                  {anomaly ? (
                    <AlertTriangle className="w-8 h-8 text-rose-400" />
                  ) : (
                    <Activity className="w-8 h-8 text-emerald-400" />
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
