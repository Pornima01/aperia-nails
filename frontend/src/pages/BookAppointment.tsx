import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle, Clock, CalendarDays, User, Phone, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { Service } from '../types';

const TIME_SLOTS = [
  '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00',
];

function formatTime(t: string) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2,'0')} ${ampm}`;
}

export default function BookAppointment() {
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState({
    client_name: '', phone: '',
    service_id: '', date: '', time: '',
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=details, 2=service+time

  useEffect(() => { api.getServices().then(setServices); }, []);

  const selectedService = services.find(s => s.id === form.service_id);

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (step === 1) {
      if (!form.client_name.trim()) e.client_name = 'Name required';
      if (!form.phone.trim()) e.phone = 'Phone required';
    }
    if (step === 2) {
      if (!form.service_id) e.service_id = 'Pick a service';
      if (!form.date) e.date = 'Pick a date';
      if (!form.time) e.time = 'Pick a time';
    }
    return e;
  };

  const nextStep = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setStep(2);
  };

  const handleBook = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    await api.bookPublic(form);
    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4"
        style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #fdfcfa 50%, #fef9c3 100%)' }}>
        <div className="page-enter bg-white/90 backdrop-blur-md rounded-3xl shadow-lift border border-lavender-100 p-8 sm:p-12 text-center max-w-sm w-full">
          <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-500" />
          </div>
          <h2 className="font-display text-2xl text-lavender-800 mb-2">All Booked! ✨</h2>
          <p className="text-sm text-lavender-400 mb-2">We'll see you soon, {form.client_name}!</p>
          {selectedService && (
            <div className="bg-lavender-50 rounded-xl p-3 mt-4 mb-6 border border-lavender-100 text-sm text-lavender-600">
              <p className="font-semibold">{selectedService.name}</p>
              <p className="text-xs text-lavender-400 mt-0.5">{form.date} at {formatTime(form.time)}</p>
            </div>
          )}
          <button
            onClick={() => { setSuccess(false); setForm({ client_name: '', phone: '', service_id: '', date: '', time: '' }); setStep(1); }}
            className="px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all shadow-[0_4px_14px_rgba(139,92,246,0.25)] hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }}
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-8"
      style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #fdfcfa 50%, #fef9c3 100%)' }}>

      {/* Decorative */}
      <div className="fixed top-0 right-0 w-96 h-96 rounded-full opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #c4b5fd, transparent)', transform: 'translate(30%,-30%)' }} />
      <div className="fixed bottom-0 left-0 w-80 h-80 rounded-full opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #fef08a, transparent)', transform: 'translate(-30%,30%)' }} />

      <div className="page-enter w-full max-w-lg">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-lift border border-lavender-100 overflow-hidden">

          {/* Hero header */}
          <div className="px-6 sm:px-8 pt-8 pb-6 text-center"
            style={{ background: 'linear-gradient(135deg, #a78bfa15, #fef08a15)' }}>
            <div className="inline-flex w-14 h-14 items-center justify-center rounded-2xl mb-3 shadow-md"
              style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }}>
              <Sparkles size={24} className="text-white" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl text-lavender-800 mb-1">Book an Appointment</h1>
            <p className="text-sm text-lavender-400">Nail Studio • Walk-ins Welcome</p>

            {/* Step indicators */}
            <div className="flex items-center justify-center gap-2 mt-5">
              {[1,2].map(s => (
                <React.Fragment key={s}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step >= s ? 'bg-lavender-500 text-white shadow-md' : 'bg-lavender-100 text-lavender-400'
                  }`}>
                    {step > s ? <CheckCircle size={14} /> : s}
                  </div>
                  {s === 1 && <div className={`w-12 h-0.5 rounded-full transition-all ${step > 1 ? 'bg-lavender-400' : 'bg-lavender-100'}`} />}
                </React.Fragment>
              ))}
            </div>
            <div className="flex justify-center gap-10 mt-1.5 text-xs text-lavender-400">
              <span className={step === 1 ? 'text-lavender-600 font-medium' : ''}>Your Details</span>
              <span className={step === 2 ? 'text-lavender-600 font-medium' : ''}>Service & Time</span>
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-8">

            {/* Step 1 */}
            {step === 1 && (
              <div className="space-y-4 mt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-lavender-600 uppercase tracking-wider mb-1.5">
                      <User size={11} className="inline mr-1" />Your Name
                    </label>
                    <input
                      value={form.client_name}
                      onChange={e => { setForm({ ...form, client_name: e.target.value }); setErrors({ ...errors, client_name: '' }); }}
                      className={`w-full border rounded-xl px-4 py-3 text-sm text-lavender-700 placeholder-lavender-300 focus:outline-none focus:ring-2 focus:ring-lavender-300 ${errors.client_name ? 'border-red-300 bg-red-50' : 'border-lavender-200 bg-lavender-50/40'}`}
                      placeholder="Riya Sharma"
                    />
                    {errors.client_name && <p className="text-xs text-red-500 mt-1">{errors.client_name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-lavender-600 uppercase tracking-wider mb-1.5">
                      <Phone size={11} className="inline mr-1" />Phone
                    </label>
                    <input
                      value={form.phone}
                      onChange={e => { setForm({ ...form, phone: e.target.value }); setErrors({ ...errors, phone: '' }); }}
                      className={`w-full border rounded-xl px-4 py-3 text-sm text-lavender-700 placeholder-lavender-300 focus:outline-none focus:ring-2 focus:ring-lavender-300 ${errors.phone ? 'border-red-300 bg-red-50' : 'border-lavender-200 bg-lavender-50/40'}`}
                      placeholder="9876543210"
                    />
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                  </div>
                </div>
                <button
                  onClick={nextStep}
                  className="w-full py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(139,92,246,0.3)] hover:shadow-[0_6px_20px_rgba(139,92,246,0.4)] hover:-translate-y-0.5 transition-all mt-2"
                  style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }}
                >
                  Continue <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="space-y-5 mt-6">

                {/* Service */}
                <div>
                  <label className="block text-xs font-semibold text-lavender-600 uppercase tracking-wider mb-2">Choose a Service</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {services.map(s => (
                      <button
                        key={s.id}
                        onClick={() => { setForm({ ...form, service_id: s.id }); setErrors({ ...errors, service_id: '' }); }}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                          form.service_id === s.id
                            ? 'border-lavender-400 bg-lavender-100 text-lavender-800 shadow-md'
                            : 'border-lavender-100 bg-lavender-50/40 text-lavender-600 hover:border-lavender-300'
                        }`}
                      >
                        <p className="font-semibold">{s.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-lavender-500">₹{s.price}</span>
                          <span className="text-lavender-300">·</span>
                          <span className="text-xs text-lavender-400">{s.duration_minutes} min</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  {errors.service_id && <p className="text-xs text-red-500 mt-1">{errors.service_id}</p>}
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-semibold text-lavender-600 uppercase tracking-wider mb-1.5">
                    <CalendarDays size={11} className="inline mr-1" />Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => { setForm({ ...form, date: e.target.value }); setErrors({ ...errors, date: '' }); }}
                    className={`w-full border rounded-xl px-4 py-3 text-sm text-lavender-700 focus:outline-none focus:ring-2 focus:ring-lavender-300 ${errors.date ? 'border-red-300 bg-red-50' : 'border-lavender-200 bg-lavender-50/40'}`}
                  />
                  {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
                </div>

                {/* Time slots */}
                <div>
                  <label className="block text-xs font-semibold text-lavender-600 uppercase tracking-wider mb-2">
                    <Clock size={11} className="inline mr-1" />Time Slot
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {TIME_SLOTS.map(t => (
                      <button
                        key={t}
                        onClick={() => { setForm({ ...form, time: t }); setErrors({ ...errors, time: '' }); }}
                        className={`py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                          form.time === t
                            ? 'bg-lavender-500 text-white border-lavender-500 shadow-md'
                            : 'border-lavender-200 text-lavender-600 hover:border-lavender-400 bg-lavender-50/40'
                        }`}
                      >
                        {formatTime(t)}
                      </button>
                    ))}
                  </div>
                  {errors.time && <p className="text-xs text-red-500 mt-1">{errors.time}</p>}
                </div>

                {/* Selected summary */}
                {selectedService && form.date && form.time && (
                  <div className="bg-lavender-50 border border-lavender-200 rounded-xl p-4 text-sm">
                    <p className="font-semibold text-lavender-700 mb-1">Booking Summary</p>
                    <div className="text-lavender-500 text-xs space-y-0.5">
                      <p>👤 {form.client_name} · {form.phone}</p>
                      <p>💅 {selectedService.name} — ₹{selectedService.price}</p>
                      <p>📅 {form.date} at {formatTime(form.time)}</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 border border-lavender-200 py-3 rounded-xl text-sm font-medium text-lavender-600 hover:bg-lavender-50 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleBook}
                    disabled={loading || !form.service_id || !form.date || !form.time}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50 shadow-[0_4px_16px_rgba(139,92,246,0.3)] hover:shadow-[0_6px_20px_rgba(139,92,246,0.4)] hover:-translate-y-0.5"
                    style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }}
                  >
                    {loading ? 'Booking…' : 'Confirm Booking 💅'}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}