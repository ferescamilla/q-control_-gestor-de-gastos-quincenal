import React from 'react';
import { supabase } from '../services/supabase';
import { Chrome, ShieldCheck, Zap, Layers } from 'lucide-react';

export const Login: React.FC = () => {
    const handleGoogleLogin = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });

        if (error) {
            console.error('Error logging in with Google:', error.message);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Background decorative elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>

            <div className="max-w-md w-full relative z-10">
                <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] p-10 space-y-10 animate-in fade-in zoom-in duration-1000">
                    <div className="text-center space-y-6">
                        <div className="w-24 h-24 bg-gradient-to-br from-brand-500 to-brand-700 rounded-3xl flex items-center justify-center text-white font-black text-6xl mx-auto shadow-[0_20px_40px_-10px_rgba(59,130,246,0.5)] rotate-6 hover:rotate-0 transition-transform duration-500 cursor-default">
                            Q
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-5xl font-black text-white tracking-tighter">
                                Q-Control
                            </h1>
                            <p className="text-slate-400 font-semibold text-lg tracking-tight">Gestor de Gastos Inteligente</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <button
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center gap-4 bg-white text-slate-900 font-black py-5 px-8 rounded-2xl hover:bg-slate-50 transition-all active:scale-[0.96] shadow-[0_10px_20px_-5px_rgba(255,255,255,0.2)] group overflow-hidden relative"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                            <Chrome className="w-7 h-7 text-brand-600 group-hover:rotate-[360deg] transition-transform duration-700" />
                            <span className="text-lg">Continuar con Google</span>
                        </button>

                        <p className="text-center text-xs text-slate-500 px-6 leading-relaxed font-medium">
                            Organiza tus finanzas de forma segura. Tus datos están cifrados y solo tú tienes acceso a ellos.
                        </p>
                    </div>

                    <div className="pt-10 border-t border-white/10">
                        <div className="grid grid-cols-3 gap-6">
                            <div className="flex flex-col items-center gap-2 text-center group cursor-default">
                                <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-colors duration-300">
                                    <Layers className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Simple</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 text-center group cursor-default">
                                <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 group-hover:bg-teal-500 group-hover:text-white transition-colors duration-300">
                                    <Zap className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Rápido</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 text-center group cursor-default">
                                <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300">
                                    <ShieldCheck className="w-5 h-5" />
                                </div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Seguro</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center space-y-4">
                    <p className="text-slate-600 text-sm font-bold tracking-widest uppercase">
                        &copy; 2026 Q-Control
                    </p>
                    <div className="flex justify-center gap-6">
                        <span className="w-8 h-[2px] bg-slate-800"></span>
                        <span className="w-8 h-[2px] bg-brand-600"></span>
                        <span className="w-8 h-[2px] bg-slate-800"></span>
                    </div>
                </div>
            </div>
        </div>
    );
};
