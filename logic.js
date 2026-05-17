(() => {
	const output = document.getElementById('output');
	const history = document.getElementById('history');
	const keys = document.querySelector('.keys');
	const calculator = document.querySelector('.calculator');
	const macBar = document.querySelector('.mac-bar');
	const restoreBtn = document.getElementById('restore');

	let expr = '';
	const historyEntries = [];

	function updateDisplay() {
		output.value = expr || '0';
	}

	function updateHistory() {
		history.innerHTML = historyEntries.map(entry => `<div class="history-item">${entry}</div>`).join('');
	}

	function appendValue(v) {
		// prevent multiple dots in a number
		if (v === '.' ) {
			const parts = expr.split(/[^0-9.]/);
			const last = parts[parts.length-1];
			if (last.includes('.')) return;
		}

		const operators = ['+', '-', '*', '/', '^'];
		const lastChar = expr.slice(-1);
		if (operators.includes(v)) {
			if (!expr && v !== '-') return;
			if (operators.includes(lastChar)) {
				expr = expr.slice(0, -1);
			}
		}

		expr += v;
		updateDisplay();
	}

	function backspace() {
		expr = expr.slice(0, -1);
		updateDisplay();
	}

	function clearAll() {
		expr = '';
		updateDisplay();
	}

	function closeWindow() {
		clearAll();
		calculator.classList.remove('minimized', 'maximized');
		calculator.classList.add('closed');
		restoreBtn?.classList.remove('hidden');
	}

	function minimizeWindow() {
		calculator.classList.remove('closed', 'maximized');
		calculator.classList.toggle('history-open');
	}

	function restoreWindow() {
		calculator.classList.remove('closed', 'history-open');
		restoreBtn?.classList.add('hidden');
	}

	function maximizeWindow() {
		calculator.classList.remove('closed', 'minimized');
		calculator.classList.toggle('maximized');
	}

	function safeEval(s) {
		// allow digits, operators, parentheses, percent, exponent and decimal point
		if (!/^[0-9+\-*/^().%\s]+$/.test(s)) throw new Error('Invalid characters');
		// handle exponent operator
		s = s.replace(/\^/g, '**');
		// handle percent: replace n% with (n/100)
		s = s.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
		// evaluate
		// eslint-disable-next-line no-new-func
		return Function('return ' + s)();
	}

	function evaluate() {
		if (!expr) return;
		try {
			const result = safeEval(expr);
			const formatted = Number.isFinite(result) ? +parseFloat(result.toFixed(12)) : result;
			historyEntries.unshift(`${expr} = ${formatted}`);
			if (historyEntries.length > 10) historyEntries.pop();
			updateHistory();
			expr = String(formatted);
			updateDisplay();
		} catch (e) {
			output.value = 'Error';
			expr = '';
		}
	}

	keys.addEventListener('click', (e) => {
		const btn = e.target.closest('button');
		if (!btn || btn.disabled) return;
		const action = btn.dataset.action;
		const val = btn.dataset.value;
		if (action === 'clear') return clearAll();
		if (action === 'back') return backspace();
		if (action === 'equals') return evaluate();
		if (val) return appendValue(val);
	});

	if (macBar) {
		const macButtons = macBar.querySelectorAll('button[data-action]');
		macButtons.forEach((btn) => {
			btn.addEventListener('click', () => {
				const action = btn.dataset.action;
				if (action === 'close') return closeWindow();
				if (action === 'minimize') return minimizeWindow();
				if (action === 'maximize') return maximizeWindow();
			});
		});
	}

	restoreBtn?.addEventListener('click', restoreWindow);

	// keyboard support
	window.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') { e.preventDefault(); return evaluate(); }
		if (e.key === 'Backspace') return backspace();
		if (e.key === 'Escape') return clearAll();
		const allowed = '0123456789+-/*^().%.';
		if (allowed.includes(e.key)) {
			e.preventDefault();
			appendValue(e.key);
		}
	});

	// initialize
	clearAll();
})();

