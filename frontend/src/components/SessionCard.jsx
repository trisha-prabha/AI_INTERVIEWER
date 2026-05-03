const SessionCard = ({ session, onClick, onDelete }) => {

    const isDeletable = session.status !== 'pending';
    const getIcon = () => {
        const r = session.role;

        if (r.includes('Python')) return '🐍';
        if (r.includes('MERN') || r.includes('MEAN') || r.includes('React') || r.includes('Frontend')) return '⚛️';
        if (r.includes('Data') || r.includes('Machine') || r.includes('AI')) return '📊';
        if (r.includes('DevOps') || r.includes('Cloud') || r.includes('SRE')) return '☁️';
        if (r.includes('Security') || r.includes('Cyber')) return '🛡️';
        if (r.includes('Blockchain') || r.includes('Web3')) return '⛓️';
        if (r.includes('Mobile') || r.includes('iOS') || r.includes('Android')) return '📱';
        if (r.includes('Game')) return '🎮';
        if (r.includes('UI') || r.includes('UX') || r.includes('Designer')) return '🎨';
        if (r.includes('QA') || r.includes('Test')) return '🧪';
        if (r.includes('Product') || r.includes('Manager')) return '📝';
        if (r.includes('Java') || r.includes('Backend')) return '☕';

        return '💻'; // Default
    };
    const statusColor = session.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : session.status === 'in-progress' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-700';

    const iconBg = session.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600';

    const scoreColor = session.status === 'completed' ? (session.overallScore > 75 ? ' text-emerald-500' : 'text-orange-500') : 'text-slate-300';

    return (
        <div onClick={() => onClick(session)} className='group glass panel p-5 sm:p-6 flex flex-col md:flex-row items-center gap-4 transition-all hover:bg-white/10 active:scale-[0.99] cursor-pointer'>
            <div className='flex items-center gap-4 sm:gap-6 w-full md:w-auto flex-grow'>
                <div className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shadow-sm ${iconBg}`}>{getIcon()}</div>
                <div className='overflow-hidden'>
                    <h3 className='font-black text-slate-100 text-base sm:text-lg truncate group-hover:text-indigo-300'>{session.role}</h3>
                    <div className='flex items-center gap-2 text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest'>
                        <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                        <span>.</span>
                        <span className='text-slate-200 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full'>{session.level}</span>
                    </div>
                </div>
            </div>

            <div className='flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0'>
                <div className='text-left md:text-center'>
                    <p className='text-[9px] font-black text-slate-400 uppercase tracking-widest'>Global Score</p>
                    <p className={`text-xl sm:text-2xl font-black ${scoreColor}`}>
                        {session.status === 'completed' ? session.overallScore : '--'}
                    </p>
                </div>

                <div className='flex flex-col items-end gap-1.5'>
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${statusColor}`}>{session.status}</span>
                    <span className='text-indigo-300 font-bold text-xs flex items-center'>{session.status === 'completed' ? 'View interview' : 'Resume'}
                        <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path>
                        </svg>

                    </span>
                </div>

            </div>


            <div className='hidden md:block w-px h-10 bg-white/10 mx-2'></div>

            <button onClick={(e) => { e.stopPropagation(); if (isDeletable) onDelete(e, session._id) }} className='p-3 text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-2xl transition-all border border-transparent hover:border-rose-500/20' title='Delete Session'>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>

            </button>
        </div>
    )
}

export default SessionCard
