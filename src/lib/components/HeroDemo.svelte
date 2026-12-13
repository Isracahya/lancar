<script lang="ts">
	import DemoGrammar from './DemoGrammar.svelte';

	const TABS = [
		{ id: 'grammar', label: 'Grammar' },
		{ id: 'ucap', label: 'Pengucapan' },
		{ id: 'kata', label: 'Kosakata' },
		{ id: 'ngobrol', label: 'Ngobrol AI' }
	] as const;
	type Tab = (typeof TABS)[number]['id'];
	let tab: Tab = $state('grammar');

	// Contoh tampilan, bukan hasil penilaian sungguhan.
	const WORDS = [
		{ w: 'I', s: 96 },
		{ w: 'think', s: 54, tip: 'Bunyi "th" bukan "t". Selipkan ujung lidah di antara gigi, lalu tiup pelan.' },
		{ w: 'this', s: 88 },
		{ w: 'is', s: 94 },
		{ w: 'a', s: 97 },
		{ w: 'great', s: 91 },
		{ w: 'opportunity.', s: 68, tip: 'Tekanan di suku ketiga: op-por-TU-ni-ty.' }
	];
	let open = $state(1);

	function keynav(e: KeyboardEvent) {
		const i = TABS.findIndex((t) => t.id === tab);
		if (e.key === 'ArrowRight') tab = TABS[(i + 1) % TABS.length].id;
		else if (e.key === 'ArrowLeft') tab = TABS[(i + TABS.length - 1) % TABS.length].id;
		else return;
		e.preventDefault();
		(document.getElementById(`tab-${tab}`) as HTMLElement | null)?.focus();
	}
</script>

<div class="demo-wrap">
	<div class="tabs" role="tablist" aria-label="Contoh fitur" tabindex="-1" onkeydown={keynav}>
		{#each TABS as t (t.id)}
			<button
				id="tab-{t.id}"
				role="tab"
				aria-selected={tab === t.id}
				aria-controls="panel-{t.id}"
				tabindex={tab === t.id ? 0 : -1}
				class:on={tab === t.id}
				onclick={() => (tab = t.id)}>{t.label}</button
			>
		{/each}
	</div>

	<div role="tabpanel" id="panel-{tab}" aria-labelledby="tab-{tab}">
		{#if tab === 'grammar'}
			<DemoGrammar />
		{:else if tab === 'ucap'}
			<div class="sheet ruled margined panel">
				<p class="who">Kamu membaca kalimat ini</p>
				<p class="words">
					{#each WORDS as x, i (i)}
						<button
							type="button"
							class="word"
							class:low={x.s < 75}
							class:sel={open === i}
							aria-pressed={open === i}
							onclick={() => (open = i)}
						>{x.w}<span>{x.s}</span></button>{' '}
					{/each}
				</p>
				{#if WORDS[open].tip}
					<p class="hand tip">{WORDS[open].tip}</p>
				{:else}
					<p class="tip small muted">Kata ini sudah jelas. Ketuk kata yang bergaris merah.</p>
				{/if}
				<p class="score"><b>78</b> skor pengucapan <span class="muted">dari 100, dinilai per kata</span></p>
				<p class="tiny muted foot">Contoh tampilan. Di aplikasi, skornya dari rekaman suaramu sendiri.</p>
			</div>
		{:else if tab === 'kata'}
			<div class="sheet ruled margined panel">
				<p class="who">Kartu kosakata, Level 6</p>
				<p class="term">I owe you one</p>
				<p class="mean">aku berutang budi sama kamu</p>
				<p class="ex">"Thanks for covering my shift. <span class="mark">I owe you one.</span>"</p>
				<p class="small muted">Dipakai santai ke teman atau rekan kerja setelah dibantu. Ke atasan lebih aman pakai "I really appreciate it."</p>
				<p class="when">Muncul lagi <b>besok</b>, lalu <b>3 hari</b>, lalu <b>seminggu</b> lagi, supaya tidak lupa.</p>
				<p class="tiny muted foot">Setiap pelajaran punya 6 sampai 11 kartu seperti ini.</p>
			</div>
		{:else}
			<div class="sheet ruled margined panel">
				<p class="who">Telepon latihan wawancara dengan Michel</p>
				<p class="chat ai"><b>Michel</b> So, tell me a little about yourself.</p>
				<p class="chat me"><b>Kamu</b> I <span class="wrong">am graduate</span> from Bandung in 2024 and now I work in a logistic company.</p>
				<p class="chat ai"><b>Michel</b> Nice. What do you enjoy most about your job?</p>
				<div class="recap">
					<p class="hand">Catatan setelah telepon</p>
					<p class="small">"I <span class="mark">graduated</span> from..." Lulus itu kata kerja, jadi tidak pakai "am".</p>
					<p class="small">"a <span class="mark">logistics</span> company", selalu pakai s.</p>
				</div>
				<p class="tiny muted foot">Contoh percakapan. Di aplikasi kamu bicara langsung, AI menjawab dengan suara.</p>
			</div>
		{/if}
	</div>
</div>

<style>
	.tabs { display: flex; gap: 4px; padding-left: 14px; overflow-x: auto; scrollbar-width: none; }
	.tabs button {
		flex: none; border: 1px solid var(--garis); border-bottom: 0; border-radius: 8px 8px 0 0;
		background: var(--kertas2); color: var(--pensil); padding: 9px 14px 8px; font: 600 14.5px var(--f-isi); cursor: pointer;
		position: relative; top: 1px;
	}
	.tabs button.on { background: var(--kertas); color: var(--tinta); z-index: 1; }
	.tabs button:hover { color: var(--tinta); }
	.demo-wrap :global(.sheet) { border-top-left-radius: 0; }
	.panel { line-height: var(--baris); padding-top: 22px; min-height: 420px; }
	.who { font-size: 14px; font-weight: 600; color: var(--pensil); }
	.foot { line-height: 1.5; margin-top: 14px; }

	.words { margin-top: var(--baris); font-size: 21px; line-height: calc(var(--baris) * 2); }
	.word {
		border: 0; background: none; padding: 0 1px; font: inherit; color: var(--arang); cursor: pointer;
		position: relative; display: inline-block; line-height: var(--baris);
	}
	.word span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); font: 600 11.5px/1 var(--f-isi); color: var(--benar); }
	.word.low { text-decoration: underline wavy var(--koreksi); text-underline-offset: 5px; }
	.word.low span { color: var(--koreksi); }
	.word.sel { background: linear-gradient(transparent 55%, var(--stabilo) 55%, var(--stabilo) 90%, transparent 90%); }
	.tip { margin-top: 6px; min-height: calc(var(--baris) * 2); font-size: 22px; line-height: var(--baris); }
	.score { margin-top: 6px; }
	.score b { font: 700 40px/1 var(--f-judul); color: var(--tinta); margin-right: 6px; vertical-align: -4px; }

	.term { font: 700 34px/var(--baris) var(--f-judul); margin-top: var(--baris); letter-spacing: -0.02em; }
	.mean { color: var(--pensil); }
	.ex { font-size: 18px; margin-top: calc(var(--baris) / 2); }
	.when { margin-top: calc(var(--baris) / 2); border-left: 3px solid var(--tinta); padding-left: 12px; }

	.chat { font-size: 16.5px; max-width: 92%; margin-top: 8px; }
	.chat b { display: block; font-size: 13px; color: var(--pensil); line-height: 1.6; }
	.chat.me { margin-left: auto; text-align: right; }
	.recap { margin-top: 12px; border-left: 3px solid var(--koreksi); padding-left: 12px; }
	.recap .hand { font-size: 23px; }
</style>
