window.LTWords = (() => {
  const rows = {
    ko: "라인 탱글|퍼즐을 준비하고 있어요|진행 상황을 저장했어요|시작하기|이어하기|저장 후 홈으로|로비로|다음 스테이지|다시 시작|설정|언어|사운드|진동|음악|배경 색|확인|출석|연승|스테이지|오늘의 퍼즐|난이도|시간|점수|보통|힌트|구슬을 눌러 선을 지우세요|잘했어요!|최고예요!|완벽해요!|프로필|저장|닫기",
    en: "Line Tangle|Preparing the puzzle|Progress saved|Play|Continue|Save & exit|Lobby|Next stage|Retry|Settings|Language|Sound|Vibration|Music|Background|OK|Days|wins|Stage|Daily puzzle|Difficulty|Time|Score|Normal|Hint|Tap a ball to clear the line|Well done!|Great!|Perfect!|Profile|Save|Close",
    id: "Line Tangle|Menyiapkan teka-teki|Progres disimpan|Mulai|Lanjut|Simpan|Lobi|Berikut|Ulang|Opsi|Bahasa|Suara|Getar|Musik|Latar|OK|Hari|menang|Level|Harian|Kesulitan|Waktu|Skor|Normal|Petunjuk|Ketuk bola untuk menghapus garis|Bagus!|Hebat!|Sempurna!|Profil|Simpan|Tutup",
    "pt-BR": "Line Tangle|Preparando o jogo|Progresso salvo|Jogar|Continuar|Salvar e sair|Início|Próxima|Repetir|Opções|Idioma|Som|Vibração|Música|Fundo|OK|Dias|vitórias|Fase|Desafio diário|Dificuldade|Tempo|Pontos|Normal|Dica|Toque na bola para apagar a linha|Muito bem!|Ótimo!|Perfeito!|Perfil|Salvar|Fechar",
    es: "Line Tangle|Preparando el juego|Progreso guardado|Jugar|Continuar|Guardar|Inicio|Siguiente|Repetir|Ajustes|Idioma|Sonido|Vibración|Música|Fondo|OK|Días|victorias|Nivel|Reto diario|Dificultad|Tiempo|Puntos|Normal|Pista|Toca una bola para borrar la línea|¡Muy bien!|¡Genial!|¡Perfecto!|Perfil|Guardar|Cerrar",
    th: "Line Tangle|กำลังเตรียมเกม|บันทึกแล้ว|เล่น|เล่นต่อ|บันทึก|หน้าหลัก|ด่านต่อไป|ลองใหม่|ตั้งค่า|ภาษา|เสียง|การสั่น|เพลง|พื้นหลัง|ตกลง|วัน|ชนะ|ด่าน|ด่านรายวัน|ความยาก|เวลา|คะแนน|ปกติ|คำใบ้|แตะลูกแก้วเพื่อลบเส้น|เก่งมาก!|ยอดเยี่ยม!|สมบูรณ์แบบ!|โปรไฟล์|บันทึก|ปิด",
    vi: "Line Tangle|Đang chuẩn bị|Đã lưu tiến độ|Chơi|Tiếp tục|Lưu và về|Sảnh|Màn sau|Chơi lại|Cài đặt|Ngôn ngữ|Âm thanh|Rung|Nhạc|Nền|OK|Ngày|thắng|Màn|Hằng ngày|Độ khó|Thời gian|Điểm|Thường|Gợi ý|Chạm vào bi để xóa đường|Giỏi lắm!|Tuyệt!|Hoàn hảo!|Hồ sơ|Lưu|Đóng",
    pl: "Line Tangle|Przygotowanie gry|Zapisano postęp|Graj|Kontynuuj|Zapisz|Menu|Dalej|Powtórz|Opcje|Język|Dźwięk|Wibracje|Muzyka|Tło|OK|Dni|wygr.|Poziom|Zadanie dnia|Trudność|Czas|Wynik|Zwykły|Pomoc|Dotknij kulki, aby usunąć linię|Brawo!|Super!|Idealnie!|Profil|Zapisz|Zamknij",
    tr: "Line Tangle|Oyun hazırlanıyor|İlerleme kaydedildi|Oyna|Devam|Kaydet|Lobi|Sonraki|Tekrar|Ayarlar|Dil|Ses|Titreşim|Müzik|Arka plan|Tamam|Gün|zafer|Bölüm|Günlük|Zorluk|Süre|Puan|Normal|İpucu|Çizgiyi silmek için topa dokun|Bravo!|Harika!|Kusursuz!|Profil|Kaydet|Kapat",
    ms: "Line Tangle|Menyediakan permainan|Kemajuan disimpan|Main|Teruskan|Simpan|Lobi|Seterusnya|Ulang|Tetapan|Bahasa|Bunyi|Getaran|Muzik|Latar|OK|Hari|menang|Tahap|Harian|Kesukaran|Masa|Skor|Biasa|Petua|Ketik bola untuk memadam garis|Bagus!|Hebat!|Sempurna!|Profil|Simpan|Tutup",
    fr: "Line Tangle|Préparation du jeu|Progression enregistrée|Jouer|Continuer|Enregistrer|Accueil|Suivant|Rejouer|Options|Langue|Son|Vibration|Musique|Fond|OK|Jours|succès|Niveau|Défi du jour|Difficulté|Temps|Score|Normal|Indice|Touchez une bille pour effacer le trait|Bravo !|Super !|Parfait !|Profil|Enregistrer|Fermer",
    de: "Line Tangle|Spiel wird geladen|Fortschritt gespeichert|Spielen|Weiter|Speichern|Menü|Weiter|Neustart|Optionen|Sprache|Ton|Vibration|Musik|Hintergrund|OK|Tage|Siege|Level|Tagesrätsel|Stufe|Zeit|Punkte|Normal|Tipp|Tippe auf eine Kugel, um die Linie zu löschen|Gut gemacht!|Super!|Perfekt!|Profil|Speichern|Schließen",
    it: "Line Tangle|Preparazione in corso|Progressi salvati|Gioca|Continua|Salva|Menu|Avanti|Riprova|Opzioni|Lingua|Audio|Vibrazione|Musica|Sfondo|OK|Giorni|vittorie|Livello|Sfida del giorno|Difficoltà|Tempo|Punti|Normale|Aiuto|Tocca una biglia per cancellare la linea|Bravo!|Ottimo!|Perfetto!|Profilo|Salva|Chiudi",
    ja: "Line Tangle|パズルを準備中|進行状況を保存しました|スタート|つづきから|保存して戻る|ホーム|次へ|やり直す|設定|言語|効果音|振動|音楽|背景色|確認|出席|連勝|ステージ|今日のパズル|難易度|時間|スコア|普通|ヒント|玉をタップして線を消そう|上手！|すごい！|完璧！|プロフィール|保存|閉じる",
    "zh-Hans": "Line Tangle|正在准备谜题|进度已保存|开始|继续|保存退出|大厅|下一关|重试|设置|语言|音效|振动|音乐|背景色|确定|签到|连胜|关卡|每日谜题|难度|时间|分数|普通|提示|点击珠子消除线条|真棒！|太棒了！|完美！|个人资料|保存|关闭",
    "zh-Hant": "Line Tangle|正在準備謎題|進度已儲存|開始|繼續|儲存離開|大廳|下一關|重試|設定|語言|音效|震動|音樂|背景色|確認|簽到|連勝|關卡|每日謎題|難度|時間|分數|普通|提示|點擊珠子消除線條|真棒！|太棒了！|完美！|個人資料|儲存|關閉"
  };
  rows["es-MX"] = rows.es;
  const keys = rows.ko.split("|");
  return Object.fromEntries(Object.entries(rows).map(([locale, text]) => {
    const values = text.split("|");
    if (values.length !== keys.length) throw Error(locale);
    values[0] = "String art : Line tangle";
    return [locale, Object.fromEntries(keys.map((k, i) => [k, values[i]]))];
  }));
})();
