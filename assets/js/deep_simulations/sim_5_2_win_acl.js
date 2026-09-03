(function() {
    const container = document.getElementById('deep-sim-win-container');
    if (!container) return;

    let acls = {
        parent: { allow_read: true, deny_read: false },
        child:  { allow_read: false, deny_read: false, inherit: true }
    };

    function evaluateAccess() {
        let finalRead = false;
        
        // Deny takes precedence
        if (acls.parent.deny_read || (acls.child.deny_read && !acls.child.inherit)) {
            return false;
        }

        if (acls.child.inherit) {
             if (acls.parent.deny_read) return false;
             if (acls.parent.allow_read) return true;
             return false;
        } else {
             if (acls.child.deny_read) return false;
             if (acls.child.allow_read) return true;
             return false;
        }
    }

    function render() {
        const canRead = evaluateAccess();

        container.innerHTML = `
            <div class="bg-blue-50 rounded-2xl p-6 shadow-sm border border-blue-200">
                <h3 class="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                    <i class="fab fa-windows text-blue-600"></i> סימולטור הורשת הרשאות (Windows ACL)
                </h3>
                
                <div class="flex flex-col md:flex-row gap-6 items-stretch">
                    
                    <!-- Parent Folder -->
                    <div class="flex-1 bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                        <div class="flex items-center gap-2 mb-3 border-b pb-2">
                            <i class="fas fa-folder-open text-yellow-400 text-2xl"></i>
                            <span class="font-bold text-slate-700">תיקיית אב (C:\\Secret)</span>
                        </div>
                        <div class="space-y-2">
                            <label class="flex items-center gap-2 text-sm cursor-pointer">
                                <input type="checkbox" id="win-p-allow" ${acls.parent.allow_read ? 'checked' : ''} class="w-4 h-4 text-blue-600 rounded">
                                Allow Read (קריאה)
                            </label>
                            <label class="flex items-center gap-2 text-sm cursor-pointer text-red-600 font-bold">
                                <input type="checkbox" id="win-p-deny" ${acls.parent.deny_read ? 'checked' : ''} class="w-4 h-4 text-red-600 rounded">
                                Deny Read (חסימת קריאה - עדיף!)
                            </label>
                        </div>
                    </div>

                    <!-- Arrow -->
                    <div class="flex items-center justify-center text-slate-300">
                        <i class="fas fa-arrow-left text-3xl hidden md:block"></i>
                        <i class="fas fa-arrow-down text-3xl md:hidden"></i>
                    </div>

                    <!-- Child Folder -->
                    <div class="flex-1 bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                        <div class="flex items-center gap-2 mb-3 border-b pb-2">
                            <i class="fas fa-file-alt text-blue-400 text-2xl"></i>
                            <span class="font-bold text-slate-700">קובץ (Passwords.txt)</span>
                        </div>
                        <div class="mb-3">
                            <label class="flex items-center gap-2 text-sm cursor-pointer bg-slate-100 p-2 rounded border border-slate-200">
                                <input type="checkbox" id="win-c-inherit" ${acls.child.inherit ? 'checked' : ''} class="w-4 h-4 text-blue-600 rounded">
                                <strong>הורש הרשאות מתיקיית האב</strong>
                            </label>
                        </div>
                        <div class="space-y-2 ${acls.child.inherit ? 'opacity-50 pointer-events-none' : ''}">
                            <label class="flex items-center gap-2 text-sm cursor-pointer">
                                <input type="checkbox" id="win-c-allow" ${acls.child.allow_read ? 'checked' : ''} class="w-4 h-4 text-blue-600 rounded">
                                Allow Read
                            </label>
                            <label class="flex items-center gap-2 text-sm cursor-pointer text-red-600 font-bold">
                                <input type="checkbox" id="win-c-deny" ${acls.child.deny_read ? 'checked' : ''} class="w-4 h-4 text-red-600 rounded">
                                Deny Read
                            </label>
                        </div>
                    </div>

                </div>

                <!-- Result -->
                <div class="mt-6 p-4 rounded-xl border ${canRead ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'} flex items-center justify-between transition-colors">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center text-white ${canRead ? 'bg-green-500' : 'bg-red-500'}">
                            <i class="fas ${canRead ? 'fa-check' : 'fa-times'} text-xl"></i>
                        </div>
                        <div>
                            <div class="font-bold text-lg ${canRead ? 'text-green-800' : 'text-red-800'}">
                                ${canRead ? 'גישה מאושרת!' : 'גישה נדחתה! (Access Denied)'}
                            </div>
                            <div class="text-sm ${canRead ? 'text-green-700' : 'text-red-700'}">
                                ${canRead ? 'המשתמש יכול לקרוא את הקובץ.' : 'למשתמש אין הרשאה, או שחלה עליו חסימת Deny.'}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        `;

        document.getElementById('win-p-allow').addEventListener('change', (e) => { acls.parent.allow_read = e.target.checked; render(); });
        document.getElementById('win-p-deny').addEventListener('change', (e) => { acls.parent.deny_read = e.target.checked; render(); });
        document.getElementById('win-c-inherit').addEventListener('change', (e) => { acls.child.inherit = e.target.checked; render(); });
        document.getElementById('win-c-allow').addEventListener('change', (e) => { acls.child.allow_read = e.target.checked; render(); });
        document.getElementById('win-c-deny').addEventListener('change', (e) => { acls.child.deny_read = e.target.checked; render(); });
    }

    render();
})();
