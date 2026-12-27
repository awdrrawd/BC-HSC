// ════════════════════════════════════════
//  Liko - HSC 字庫 — ES（Español）
//  一國一檔，含 UI(i18n) 與聊天(L10N) 兩套；可用 Translation/index.html 編輯後匯出。
//  載入後註冊到共用引擎：__Sys_i18n__（UI）與 __Sys_L10N__（聊天在地化）。
//  佔位符：UI 用 {name}；L10N 用 {0}（觸發者名稱）。
// ════════════════════════════════════════
(function () {
    var L = (typeof window !== 'undefined') ? window.Liko : (globalThis.Liko);
    if (!L) { console.error('[Liko HSC ES] Liko 尚未載入'); return; }
    var UI = {
    "loaded": {
        "ES": "HSC v{v} cargado\n/hsc help | /hsc setting | /hsc show panel\n¡Revisa los ajustes la primera vez que lo uses o después de actualizar!"
    },
    "help": {
        "ES": "🌀 Comandos de HSC v{v}:\n  /hsc setting       — Abrir ajustes\n  /hsc show          — Mostrar panel de control\n  /hsc test [texto]  — Activar un efecto ahora\n  /hsc climax        — Probar el efecto de clímax\n  /hsc wake          — Despertar al instante"
    },
    "cmdUnknown": {
        "ES": "⚠️ [HSC] Comando «{sub}» desconocido; escribe /hsc help"
    },
    "cantOpenSettings": {
        "ES": "⚠️ No se pueden abrir los ajustes (las preferencias aún no están listas)"
    },
    "exportDone": {
        "ES": "📤 Ajustes de HSC exportados (HSC-settings.json)"
    },
    "importDone": {
        "ES": "📥 Ajustes de HSC importados"
    },
    "xferExportTitle": {
        "ES": "Exportar ajustes"
    },
    "xferImportTitle": {
        "ES": "Importar ajustes"
    },
    "xferImportRemoteTitle": {
        "ES": "Importar ajustes a {name}"
    },
    "exportJson": {
        "ES": "Exportar a JSON"
    },
    "importBtn": {
        "ES": "Importar"
    },
    "noPermission": {
        "ES": "Sin permiso"
    },
    "secAbsent": {
        "ES": "No está en el archivo"
    },
    "secNoEdit": {
        "ES": "No puedes editar sus textos"
    },
    "secPartialEdit": {
        "ES": "Solo se importarán los textos que puedes editar"
    },
    "secOwnerOnly": {
        "ES": "Los interruptores y listas de permisos solo los cambia su dueño"
    },
    "exportSoundNote": {
        "ES": "Los sonidos subidos localmente no se exportan"
    },
    "resultTitle": {
        "ES": "Resultado de la importación"
    },
    "resOk": {
        "ES": "✅ Correcto"
    },
    "resSkipped": {
        "ES": "➖ No seleccionado, omitido"
    },
    "resAbsent": {
        "ES": "➖ No está en el archivo"
    },
    "resDenied": {
        "ES": "⛔ Sin permiso"
    },
    "resPartial": {
        "ES": "⚠️ Importado en parte"
    },
    "resFailed": {
        "ES": "❌ Falló"
    },
    "resDeniedList": {
        "ES": "Sin permiso: {list}"
    },
    "resAdjusted": {
        "ES": "{n} valor(es) no válidos ajustados o ignorados"
    },
    "resBadSound": {
        "ES": "{n} URL de sonido con formato no válido no se importaron"
    },
    "resPendingSound": {
        "ES": "{n} URL de sonido deben permitirse en los ajustes de sonido (hay Permitir todo)"
    },
    "resNone": {
        "ES": "No se importó nada"
    },
    "sndTrustConfirm": {
        "ES": "¿Permitir esta URL de sonido?\nSitio: {host}\n{url}\n\nAl reproducirse, el sitio verá tu IP. Permite solo fuentes de confianza."
    },
    "sndTrustHint": {
        "ES": "⚠️ Hay URL de sonido puestas por otros sin permitir (silenciadas hasta entonces)"
    },
    "panel_pinkFlash": {
        "ES": "Halo rosa"
    },
    "panel_spiral": {
        "ES": "Espiral"
    },
    "panel_waves": {
        "ES": "Ondas"
    },
    "panel_distort": {
        "ES": "Distorsión"
    },
    "panel_vignette": {
        "ES": "Viñeta"
    },
    "panel_danmaku": {
        "ES": "Texto flotante"
    },
    "panel_steam": {
        "ES": "Vaho"
    },
    "panel_expression": {
        "ES": "Expresión"
    },
    "panel_climax": {
        "ES": "Efecto clímax"
    },
    "panel_sound": {
        "ES": "Gemidos"
    },
    "panel_dualSound": {
        "ES": "Sonido doble"
    },
    "panel_headshot": {
        "ES": "Retrato"
    },
    "panel_openSettings": {
        "ES": "Abrir ajustes"
    },
    "panel_allOn": {
        "ES": "Todo sí"
    },
    "panel_allOff": {
        "ES": "Todo no"
    },
    "panel_intensity": {
        "ES": "Intensidad"
    },
    "panel_testPh": {
        "ES": "Texto de prueba…"
    },
    "panel_test": {
        "ES": "▶ Probar"
    },
    "panel_daily": {
        "ES": "🌀 Diario"
    },
    "panel_hypno": {
        "ES": "💫 Hipnotizar"
    },
    "errOpenSettings": {
        "ES": "No se pudieron abrir los ajustes"
    },
    "errChatBox": {
        "ES": "No se encontró el chat"
    },
    "errSoundLoad": {
        "ES": "🔇 Error al cargar los sonidos de HSC, audio desactivado"
    },
    "errSoundStore": {
        "ES": "⚠️ HSC no pudo guardar el sonido (almacenamiento lleno o no disponible)"
    },
    "sndCheckFail": {
        "ES": "⚠️ No se puede reproducir el sonido ({reason}): {url}"
    },
    "sndReasonType": {
        "ES": "formato de audio no compatible"
    },
    "sndReasonMismatch": {
        "ES": "la extensión no coincide con el contenido"
    },
    "sndReasonSize": {
        "ES": "supera los 5 MB"
    },
    "sndReasonNetwork": {
        "ES": "la descarga falló; revisa la URL y si el sitio permite el acceso desde otros orígenes"
    },
    "sndImportWarn": {
        "ES": "⚠️ Advertencia de seguridad\nLas URL de sonido importadas pueden venir de otra persona. Al reproducirlas, el sitio puede ver tu IP.\nDespués de importar, revisa las URL en «Sonidos» y permítelas tú.\n¿Importar los sonidos?"
    },
    "sndRemoteWarn": {
        "ES": "⚠️ Los sonidos solo se aplican si la otra persona acepta.\nLos demás elementos seleccionados se aplican de inmediato; no necesitas esperar."
    },
    "agree": {
        "ES": "Aceptar"
    },
    "decline": {
        "ES": "Rechazar"
    },
    "sndOffer": {
        "ES": "{who} quiere configurar tus sonidos:\n{list}\nEstos sitios pueden ver tu IP al reproducirlos.\nDespués de aceptar, revisa las URL en «Sonidos» y permítelas tú; las no permitidas no se reproducirán."
    },
    "sndOfferDone": {
        "ES": "✅ Se aplicó la configuración de sonido de {who}"
    },
    "sndOfferDenied": {
        "ES": "Rechazaste la configuración de sonido de {who}; tus sonidos no cambian"
    },
    "sndOfferGone": {
        "ES": "Esta solicitud de sonido caducó o no se puede aplicar"
    },
    "resAwait": {
        "ES": "Esperando aceptación"
    },
    "errSoundRead": {
        "ES": "⚠️ HSC no pudo leer el archivo de sonido"
    },
    "errSoundDelete": {
        "ES": "⚠️ HSC no pudo borrar el sonido"
    },
    "errSoundLib": {
        "ES": "⚠️ Sonidos locales ilegibles"
    },
    "errBackupWrite": {
        "ES": "⚠️ HSC no pudo guardar la copia local (almacenamiento del navegador lleno o desactivado)"
    },
    "errSoundSave": {
        "ES": "⚠️ HSC no pudo guardar los ajustes de sonido (almacenamiento lleno o desactivado)"
    },
    "errLoadBlocked": {
        "ES": "⚠️ HSC no pudo leer tus ajustes. El guardado está en pausa para protegerlos. Importa un archivo o restablece si aceptas perder los datos antiguos."
    },
    "errLoadCorrupt": {
        "ES": "⚠️ Una copia de tus ajustes HSC era ilegible; se cargó la otra. El original se conserva en localStorage (HSC_settings_corrupt_…)."
    },
    "errExport": {
        "ES": "⚠️ Error al exportar los ajustes HSC: {msg}"
    },
    "errImport": {
        "ES": "⚠️ Error al importar los ajustes HSC: {msg}"
    },
    "errImportRead": {
        "ES": "⚠️ HSC no pudo leer el archivo a importar"
    },
    "sndTrustAll": {
        "ES": "⚠️ Permitir todo ({n})"
    },
    "sndTrustAllConfirm": {
        "ES": "¿Permitir estas {n} URL de sonido?\n\n{list}\n\nEstos sitios verán tu IP al reproducir. Permite solo fuentes de confianza."
    },
    "editedYourText": {
        "ES": "📝 {who} editó tu texto de hipnosis de HSC"
    },
    "accessedYourText": {
        "ES": "👁 {who} está viendo tu texto de HSC"
    },
    "tab_basic": {
        "ES": "Básico"
    },
    "tab_effects": {
        "ES": "Efectos"
    },
    "tab_texts": {
        "ES": "Textos"
    },
    "tab_expr": {
        "ES": "Expresión"
    },
    "tab_sounds": {
        "ES": "Sonidos"
    },
    "tab_about": {
        "ES": "Acerca de"
    },
    "exit": {
        "ES": "Salir"
    },
    "info": {
        "ES": "── Información ──"
    },
    "cancel": {
        "ES": "Cancelar"
    },
    "confirm": {
        "ES": "Confirmar"
    },
    "save": {
        "ES": "💾 Guardar"
    },
    "delete": {
        "ES": "🗑 Eliminar"
    },
    "upload": {
        "ES": "Subir"
    },
    "clear": {
        "ES": "Borrar"
    },
    "other": {
        "ES": "Otro"
    },
    "restoreDefault": {
        "ES": "Restablecer"
    },
    "export": {
        "ES": "Exportar"
    },
    "import": {
        "ES": "Importar"
    },
    "enabledOn": {
        "ES": "HSC activado"
    },
    "enabledOff": {
        "ES": "HSC desactivado"
    },
    "enabledDesc": {
        "ES": "Al activarlo, este complemento añade efectos muy inmersivos, algunos potencialmente incómodos (destellos intensos, pantalla quebrada y sacudidas). Úsalo bajo tu responsabilidad."
    },
    "intensity": {
        "ES": "Intensidad"
    },
    "depthMax": {
        "ES": "Profundidad"
    },
    "depthNone": {
        "ES": "Desactivada"
    },
    "depthLight": {
        "ES": "Leve"
    },
    "depthMed": {
        "ES": "Media"
    },
    "depthHeavy": {
        "ES": "Intensa"
    },
    "interval": {
        "ES": "Intervalo"
    },
    "minutes": {
        "ES": "min (1~99)"
    },
    "depthEffects": {
        "ES": "── Efectos de profundidad ──"
    },
    "triggerTarget": {
        "ES": "Quién activa"
    },
    "anyone": {
        "ES": "Cualquiera"
    },
    "whitelistOnly": {
        "ES": "Lista blanca"
    },
    "whitelist": {
        "ES": "Lista blanca"
    },
    "allowOthersOn": {
        "ES": "Permitir que otros editen mi texto: SÍ"
    },
    "allowOthersOff": {
        "ES": "Permitir que otros editen mi texto: NO"
    },
    "climaxMode": {
        "ES": "Modo de clímax"
    },
    "climaxOnOrgasm": {
        "ES": "Al llegar al orgasmo"
    },
    "climaxAlways": {
        "ES": "Siempre"
    },
    "sec_hypnoText": {
        "ES": "Texto de hipnosis"
    },
    "sec_statusMsg": {
        "ES": "Mensaje de estado"
    },
    "sec_triggerWords": {
        "ES": "Palabras activadoras"
    },
    "expr_edit": {
        "ES": "🎭 Editar expresión"
    },
    "expr_item": {
        "ES": "Rostro {n}"
    },
    "expr_add": {
        "ES": "＋ Añadir desde el editor"
    },
    "expr_hint": {
        "ES": "Configura la expresión a la derecha y pulsa Guardar en una fila o Añadir para almacenarla"
    },
    "eyebrows": {
        "ES": "Cejas"
    },
    "eyes": {
        "ES": "Ojos"
    },
    "mouth": {
        "ES": "Boca"
    },
    "blush": {
        "ES": "Rubor"
    },
    "exprNone": {
        "ES": "— Ninguna —"
    },
    "previewLoading": {
        "ES": "Cargando vista previa…"
    },
    "confirmReplace": {
        "ES": "¿Sustituir «{name}» por el contenido del editor?"
    },
    "confirmDelete": {
        "ES": "¿Eliminar «{name}»?"
    },
    "confirmReset": {
        "ES": "¿Borrar los rostros personalizados y restaurar los 4 incluidos?"
    },
    "snd_lib": {
        "ES": "🔊 Biblioteca de sonidos"
    },
    "snd_preset": {
        "ES": "Predefinido"
    },
    "snd_local": {
        "ES": "Local"
    },
    "snd_assignTo": {
        "ES": "Asignar a «{label}»: pulsa un sonido de arriba"
    },
    "snd_pickHint": {
        "ES": "Pulsa «Otro» en una ranura para asignarlo aquí; pulsa directamente para escucharlo."
    },
    "about_author": {
        "ES": "Autora: Likolisu"
    },
    "about_dev": {
        "ES": "Proyecto personal creado como afición; puede contener errores. Informa de ellos en GitHub."
    },
    "about_report": {
        "ES": "🐛 Informar en GitHub"
    },
    "about_assets": {
        "ES": "── Todos los recursos son de uso libre ──"
    },
    "intensityD": {
        "ES": "Potencia general de los efectos (0,1~3,0); también fija la profundidad de fondo (≈1 leve/2 media/3 intensa, limitada por Profundidad). Arrastra el control."
    },
    "depthMaxD": {
        "ES": "Nivel máximo de hipnosis de fondo (independiente de VOICE). «Desactivada» detiene el ciclo."
    },
    "intervalD": {
        "ES": "Frecuencia de la hipnosis de fondo (1~99 min). No se repite si Profundidad está desactivada."
    },
    "depthRowLight": {
        "ES": "Leve"
    },
    "depthRowMed": {
        "ES": "Media"
    },
    "depthRowHeavy": {
        "ES": "Intensa"
    },
    "fx_smoke": {
        "ES": "Humo"
    },
    "fx_smokeD": {
        "ES": "Neblina rosa ocasional"
    },
    "fx_pant": {
        "ES": "Jadeo"
    },
    "fx_pantD": {
        "ES": "Vaho rítmico al respirar"
    },
    "fx_danmaku": {
        "ES": "Danmaku"
    },
    "fx_danmakuD": {
        "ES": "Las líneas del chat se vuelven danmaku hipnótico"
    },
    "fx_ghost": {
        "ES": "Fantasma"
    },
    "fx_ghostD": {
        "ES": "Una figura susurra detrás de ti y el texto aparece junto a tu oído"
    },
    "fx_figblur": {
        "ES": "Desenfocar figura"
    },
    "fx_figblurD": {
        "ES": "La pantalla se desenfoca mientras la figura o fantasma queda nítida"
    },
    "fx_sfx": {
        "ES": "Efecto sonoro"
    },
    "fx_sfxD": {
        "ES": "Reproduce el sonido de profundidad"
    },
    "fx_chatblur": {
        "ES": "Desenfocar chat"
    },
    "fx_chatblurD": {
        "ES": "Desenfoca el registro de chat de la derecha"
    },
    "fx_fade": {
        "ES": "Aparición de mensajes"
    },
    "fx_fadeD": {
        "ES": "Los mensajes nuevos aparecen lentamente"
    },
    "triggerTargetD": {
        "ES": "Quién puede activar tu hipnosis diciendo una palabra activadora. «Lista blanca» = solo miembros incluidos."
    },
    "allowEdit": {
        "ES": "Permitir editar textos"
    },
    "allowEditD": {
        "ES": "Quién puede añadir o quitar texto hipnótico desde tu perfil. «Solo yo» = únicamente tú; «Lista blanca» = miembros incluidos (también tú)."
    },
    "editOff": {
        "ES": "Solo yo"
    },
    "editAny": {
        "ES": "Cualquiera"
    },
    "editWhitelist": {
        "ES": "Lista blanca"
    },
    "editPermTitle": {
        "ES": "Quién puede editar"
    },
    "editPermTitleD": {
        "ES": "Quién puede añadir o quitar cada tipo de contenido de tu perfil. «Solo yo», «Lista blanca» o «Cualquiera». Todos usan la misma lista blanca inferior."
    },
    "on": {
        "ES": "Sí"
    },
    "off": {
        "ES": "No"
    },
    "seeOthersPant": {
        "ES": "Ver jadear a otras"
    },
    "seeOthersPantD": {
        "ES": "Muestra el vaho de otras personas de la sala cuando son hipnotizadas y lo transmiten. Desactivado por defecto."
    },
    "seeOthersHypnoLabel": {
        "ES": "Progreso de hipnosis"
    },
    "seeOthersHypnoD": {
        "ES": "Muestra una esfera de progreso sobre otras usuarias de HSC en la sala usando el valor que transmiten. Activado por defecto."
    },
    "seeOthersTalisLabel": {
        "ES": "Talismán hipnótico"
    },
    "seeOthersTalisD": {
        "ES": "Muestra un talismán sobre quienes están bajo control profundo. Activado por defecto."
    },
    "hscOrbTip": {
        "ES": "Progreso de hipnosis HSC: {n}%"
    },
    "hscOrbTipTime": {
        "ES": "HSC despierta en {t}"
    },
    "hscOrbTipInf": {
        "ES": "Hipnosis HSC activa (sin despertar automático)"
    },
    "hypnoClimaxLabel": {
        "ES": "Clímax hipnótico"
    },
    "tab_voice": {
        "ES": "Hipnosis por voz"
    },
    "tab_daily": {
        "ES": "Interferencia periódica"
    },
    "tab_state": {
        "ES": "Estado hipnótico"
    },
    "sec_effects": {
        "ES": "Ajustes de efectos"
    },
    "voiceEnabledLabel": {
        "ES": "Hipnosis por voz"
    },
    "voiceEnabledD": {
        "ES": "Modifica textos, palabras activadoras y efectos mediante «Hear my voice» de BCX o los ajustes de HSC. Consulta la pestaña Hipnosis por voz."
    },
    "dailyEnabledLabel": {
        "ES": "Interferencia periódica"
    },
    "dailyEnabledD": {
        "ES": "Hipnosis que se activa periódicamente sin palabras activadoras. Consulta su pestaña para más detalles."
    },
    "stateEnabledLabel": {
        "ES": "Estado hipnótico"
    },
    "stateEnabledD": {
        "ES": "Efectos de estado alterado de HSC, activados al llegar al 100 % de hipnosis. Consulta la pestaña Estado hipnótico."
    },
    "arousalVoiceLabel": {
        "ES": "Excitación – Voz"
    },
    "arousalVoiceD": {
        "ES": "Excitación añadida por cada hipnosis de voz (0–20; 0 = desactivada)."
    },
    "arousalDailyLabel": {
        "ES": "Excitación – Periódica"
    },
    "arousalDailyD": {
        "ES": "Excitación añadida por cada interferencia periódica (0–20; 0 = desactivada)."
    },
    "hypnoVoiceLabel2": {
        "ES": "Hipnosis – Voz"
    },
    "hypnoVoiceD2": {
        "ES": "Hipnosis añadida por voz (0–20). No tiene efecto si Estado hipnótico está desactivado."
    },
    "hypnoDailyLabel": {
        "ES": "Hipnosis – Periódica"
    },
    "hypnoDailyD": {
        "ES": "Hipnosis añadida por interferencia periódica (0–20). No tiene efecto si Estado hipnótico está desactivado."
    },
    "seeOthersEffect": {
        "ES": "Ver efectos ajenos"
    },
    "autoWakeLabel": {
        "ES": "Despertar automático"
    },
    "autoWakeD": {
        "ES": "Al entrar en estado hipnótico inicia una cuenta atrás (15–99 min); al llegar a 0 despiertas. Desactivado: solo las palabras de despertar te liberan (aparece ∞ encima)."
    },
    "hypnoExtendLabel": {
        "ES": "Prolongar hipnosis"
    },
    "hypnoExtendD": {
        "ES": "Cada activación por voz o ambiente durante el estado hipnótico alarga el despertar (10–990 s, pasos de 10 s; puede superar la duración base)."
    },
    "minUnit": {
        "ES": "min"
    },
    "secUnit": {
        "ES": "s"
    },
    "showProfileBtnLabel": {
        "ES": "Editar textos ajenos"
    },
    "showProfileBtnD": {
        "ES": "Controla si aparece el botón para editar textos HSC en perfiles ajenos."
    },
    "hypnoAnimLabel": {
        "ES": "Animación hipnótica"
    },
    "hypnoAnimD": {
        "ES": "Activa la animación del talismán hipnótico (en desarrollo)."
    },
    "hypnoStyleLabel": {
        "ES": "Estilo del talismán"
    },
    "hypnoStyleD": {
        "ES": "Patrón usado por la animación (12 en total); pasa el cursor para previsualizarlo."
    },
    "hypnoStyleName": {
        "ES": "Estilo {n}"
    },
    "fx_headTalisman": {
        "ES": "Talismán en la frente"
    },
    "fx_headTalismanD": {
        "ES": "Durante el control profundo, un talismán permanece y vibra sobre la frente (opción independiente; no requiere animación)."
    },
    "fx_faceCensor": {
        "ES": "Bloqueo de reconocimiento facial"
    },
    "fx_faceCensorD": {
        "ES": "Bajo control profundo no distingues los rostros ajenos; un garabato retorcido los cubre."
    },
    "fx_nameCensor": {
        "ES": "Bloqueo de reconocimiento de nombres"
    },
    "nameCensorPlayer": {
        "ES": "Solo personaje"
    },
    "nameCensorNetwork": {
        "ES": "Incluye relaciones"
    },
    "fx_nameCensorD": {
        "ES": "Bajo control profundo no puedes leer nombres ni ID ajenos (se ocultan etiquetas y perfiles)."
    },
    "censorStyleLabel": {
        "ES": "Estilo de garabato"
    },
    "censorStyleD": {
        "ES": "Elige uno de los dos estilos para cubrir los rostros."
    },
    "censorOff": {
        "ES": "Desactivado"
    },
    "censorStyleCircle": {
        "ES": "Círculos"
    },
    "censorStyleLine": {
        "ES": "Líneas"
    },
    "fx_crowd": {
        "ES": "Mostrar público"
    },
    "fx_crowdD": {
        "ES": "Bajo control profundo, aparece abajo una fila de observadores que transmite la sensación de estar rodeada y vigilada."
    },
    "resetAll": {
        "ES": "Restaurar valores"
    },
    "resetAllD": {
        "ES": "Restablece todos los ajustes de HSC."
    },
    "confirmResetAll": {
        "ES": "¿Restablecer todos los ajustes de HSC? No se puede deshacer."
    },
    "hypnoLabel": {
        "ES": "Nivel de hipnosis"
    },
    "hypnoD": {
        "ES": "Hipnosis acumulada (0–100; baja 1 cada 12 s). Al 100 % entras en control profundo; por debajo del 15 % quedas libre."
    },
    "hypnoVoiceLabel": {
        "ES": "Hipnosis por voz"
    },
    "hypnoVoiceD": {
        "ES": "Cantidad añadida por cada hipnosis de voz (0–20; 0 = desactivada)."
    },
    "hypnoDepthLabel": {
        "ES": "Hipnosis por profundidad"
    },
    "hypnoDepthD": {
        "ES": "Cantidad añadida por cada hipnosis de profundidad (0–10; 0 = desactivada)."
    },
    "sec_wakeWord": {
        "ES": "Palabras de despertar"
    },
    "wakeWordD": {
        "ES": "Cuando otra persona de la sala dice una, despiertas al instante (si la hipnosis supera el 80 %, baja al 80 %). Decirla tú no tiene efecto. Una por línea."
    },
    "wakeWordPh": {
        "ES": "p. ej., despierta"
    },
    "sec_hypnoResponse": {
        "ES": "Respuesta hipnótica"
    },
    "hypnoResponseD": {
        "ES": "Bajo control profundo (100 %), tus palabras pueden ser interceptadas y sustituidas por una de estas frases. Una por línea; $me = tu nombre."
    },
    "hypnoResponsePh": {
        "ES": "p. ej., Sí, Ama"
    },
    "allowedPhrasesLabel": {
        "ES": "Frases permitidas"
    },
    "allowedPhrasesD": {
        "ES": "Bajo control profundo, si tu frase completa coincide exactamente con una de estas, se dice con normalidad. Una por línea."
    },
    "allowedPhrasesPh": {
        "ES": "p. ej., Sí, Ama"
    },
    "arousalStepLabel": {
        "ES": "Excitación"
    },
    "arousalStepD": {
        "ES": "Excitación añadida por activación hipnótica (0–20; 0 = desactivada)."
    },
    "depthEffectsHint": {
        "ES": "Elige qué efectos aparecen en cada activación programada."
    },
    "expr_new": {
        "ES": "Añadir"
    },
    "defaultResponses": {
        "ES": "Sí, Ama\n$me es una buena chica\n$me obedecerá\n¡Mmm! ¡Ahhh~!"
    },
    "hs_enterForced": {
        "ES": "La mente de $me se erosiona sin descanso; su mirada se vacía cada vez más, hasta hundirse por completo en el trance."
    },
    "hs_forcedIdle": {
        "ES": "$me mira al vacío con ojos huecos. Sus labios tiemblan a veces como si quisiera hablar, pero no emite sonido alguno: no responde, como una marioneta bajo control absoluto."
    },
    "hs_exitForced": {
        "ES": "Al cabo de un rato, la erosión se retira lentamente de la mente de $me; un débil brillo regresa a sus ojos vacíos mientras recupera la consciencia."
    },
    "hs_thinking": {
        "ES": "$me se detiene, aturdida, y piensa un instante…"
    },
    "hs_blank": {
        "ES": "$me se queda inmóvil y ausente, sin decir nada"
    },
    "hs_pause": {
        "ES": "$me vacila un instante antes de hablar"
    },
    "hs_intercept": {
        "ES": "$me quiere decir algo, pero el pensamiento se desvanece al instante"
    },
    "hs_lewd": {
        "ES": "La mente de $me ya solo alberga pensamientos lascivos"
    },
    "hs_lewdFallback": {
        "ES": "$me empieza a masturbarse involuntariamente…"
    },
    "l10n_test": {
        "ES": "[Prueba de traducción] HSC ha localizado al instante el mensaje de {name} ✅"
    },
    "hypnoClimaxD": {
        "ES": "Al llegar al control profundo (100 %), provoca un orgasmo hipnótico usando el sistema nativo de BC y respetando la negación o el edging. No actúa si la excitación está desactivada."
    },
    "sec_stateMsgFx": {
        "ES": "Efectos de mensajes"
    },
    "stateDanmakuChatLabel": {
        "ES": "Danmaku — chat"
    },
    "stateDanmakuChatD": {
        "ES": "Durante el control profundo, los mensajes ajenos cruzan la pantalla como danmaku (tamaño aleatorio 14–20)."
    },
    "stateDanmakuWhisperLabel": {
        "ES": "Danmaku — susurros"
    },
    "stateDanmakuWhisperD": {
        "ES": "Durante el control profundo, los susurros dirigidos a ti aparecen como danmaku morado junto a tu oído."
    },
    "stateMsgSmokeLabel": {
        "ES": "Obstrucción de mensajes"
    },
    "stateMsgSmokeD": {
        "ES": "Durante el control profundo, cada mensaje (salvo los del sistema local y entradas/salidas) queda cubierto de humo; haz clic para disiparlo lentamente."
    },
    "stateMsgInterfereLabel": {
        "ES": "Interferencia de mensajes"
    },
    "stateMsgInterfereD": {
        "ES": "Durante el control profundo, los mensajes de entrada y salida se convierten en impresiones vagas y oníricas."
    },
    "stateSmokeHint": {
        "ES": "Haz clic para revelar"
    },
    "stateInterfereEnter": {
        "ES": "Alguien ha entrado…\nAhora parece haber más gente…\nEl ambiente se siente más ruidoso…\nHay más ojos sobre ti…"
    },
    "stateInterfereLeave": {
        "ES": "Alguien se ha ido…\nAhora parece más vacío…"
    },
    "remoteEditTitle": {
        "ES": "Editar el texto HSC de {name}"
    },
    "remoteEditHint": {
        "ES": "Una frase por línea. $me = persona hipnotizada; $n = salto de línea; las líneas de estado que empiezan por $a se envían como Acción. Al guardar se le envía el texto (solo se aplicará si aún permite editar)."
    },
    "remoteEditSave": {
        "ES": "💾 Guardar y enviar"
    },
    "remoteEditSent": {
        "ES": "📤 Enviado a {name}; esperando que lo aplique…"
    },
    "remoteEditLoading": {
        "ES": "⏳ Leyendo el texto HSC actual de {name}…"
    },
    "remoteEditLoadFail": {
        "ES": "⚠️ No se pudo obtener el texto de {name} (quizá esté desconectada o no tenga HSC). Inténtalo de nuevo."
    },
    "remoteEditOk": {
        "ES": "✅ {name} aplicó tu edición"
    },
    "remoteEditDenied": {
        "ES": "⚠️ {name} no aplicó tu edición (no estás en su lista blanca)"
    },
    "profileEditBtn": {
        "ES": "Editar su texto HSC"
    },
    "profileEditOff": {
        "ES": "No permite editar sus textos"
    },
    "profileEditDisabled": {
        "ES": "Ha desactivado HSC"
    },
    "profileEditNoPerm": {
        "ES": "No estás en su lista blanca; no puedes editar"
    },
    "remoteEditNoPerm": {
        "ES": "No puedes editar esto"
    },
    "whitelistOwner": {
        "ES": "Dueño"
    },
    "whitelistLover": {
        "ES": "Pareja"
    },
    "whitelistFriend": {
        "ES": "Amigos"
    },
    "whitelistD": {
        "ES": "Números de miembro o variables ($owner = dueña, $lover = amantes incl. AFC, $friend = amigas, $white = lista blanca de BC), separados por comas o espacios. Se comparte entre todos los permisos «Lista blanca»."
    },
    "textsResetD": {
        "ES": "Restablece texto hipnótico, estado y palabras activadoras según el idioma actual (úsalo tras cambiar de idioma para actualizar la traducción)."
    },
    "confirmTextsReset": {
        "ES": "¿Sustituir tus textos de hipnosis, mensajes de estado y palabras activadoras por los predeterminados del idioma actual?"
    },
    "whitelistPh": {
        "ES": "p. ej., 12345, 67890"
    },
    "dataMenu": {
        "ES": "Importar / exportar ajustes"
    },
    "importPerm": {
        "ES": "Quién puede importar ajustes"
    },
    "importPermD": {
        "ES": "Las personas de la lista pueden exportar e importar tus ajustes HSC (no interruptores ni listas; los textos requieren además permiso de edición). Por defecto solo el dueño."
    },
    "importNoPerm": {
        "ES": "No tienes permiso para importar o exportar sus ajustes"
    },
    "confirmRemoteImport": {
        "ES": "¿Importar estos ajustes a {name}? Sus ajustes se sobrescribirán."
    },
    "remoteImportOk": {
        "ES": "✅ Ajustes importados a {name}"
    },
    "xferTimeout": {
        "ES": "⚠️ {name} no responde"
    },
    "xferDenied": {
        "ES": "⚠️ {name} lo rechazó o no pudo completarlo"
    },
    "xferTooBig": {
        "ES": "⚠️ Los ajustes de HSC son demasiado grandes para enviarlos"
    },
    "settingsExportedBy": {
        "ES": "👁 {who} exportó tus ajustes de HSC"
    },
    "settingsImportedBy": {
        "ES": "📥 {who} importó ajustes en tu HSC"
    },
    "exportD": {
        "ES": "Elige secciones y descarga un JSON (sin idioma, volumen ni sonidos subidos)."
    },
    "volume": {
        "ES": "Volumen de HSC: {n}%"
    },
    "mute": {
        "ES": "Silenciar"
    },
    "unmute": {
        "ES": "Activar sonido"
    },
    "language": {
        "ES": "Idioma"
    },
    "importD": {
        "ES": "Importar desde un JSON eligiendo las secciones."
    },
    "effectsHint": {
        "ES": "Activa cada efecto disparado por VOICE; pasa el cursor para ver su descripción."
    },
    "ev_pinkFlash": {
        "ES": "Resplandor rosa"
    },
    "ev_pinkFlashD": {
        "ES": "Un brillo rosa baña la pantalla y crea una atmósfera brumosa."
    },
    "ev_hypnoSpiral": {
        "ES": "Espiral hipnótica"
    },
    "ev_hypnoSpiralD": {
        "ES": "Una espiral giratoria aparece sobre la cabeza."
    },
    "ev_hypnoWaves": {
        "ES": "Ondas concéntricas"
    },
    "ev_hypnoWavesD": {
        "ES": "Ondas concéntricas se expanden desde la izquierda."
    },
    "ev_screenDistort": {
        "ES": "Distorsión"
    },
    "ev_screenDistortD": {
        "ES": "La pantalla se retuerce y desenfoca ligeramente."
    },
    "ev_vignette": {
        "ES": "Viñeta"
    },
    "ev_vignetteD": {
        "ES": "Los bordes se oscurecen para centrar la mirada."
    },
    "ev_danmaku": {
        "ES": "Texto danmaku"
    },
    "ev_danmakuD": {
        "ES": "La línea principal aparece sobre la cabeza y la narración se dispersa por la izquierda (incluye el historial)."
    },
    "ev_steam": {
        "ES": "Vaho"
    },
    "ev_steamD": {
        "ES": "Una suave niebla sale de la boca."
    },
    "ev_expression": {
        "ES": "Expresión"
    },
    "ev_expressionD": {
        "ES": "Aplica una expresión al azar durante la hipnosis y luego la restaura."
    },
    "ev_chatFade": {
        "ES": "Aparición de mensajes"
    },
    "ev_chatFadeD": {
        "ES": "Durante 10 s tras una activación, los mensajes nuevos aparecen lentamente (estilo fantasma de LSCG)."
    },
    "ev_climax": {
        "ES": "Efecto de clímax"
    },
    "ev_climaxD": {
        "ES": "Pantalla quebrada, destello rojo/blanco y sacudida."
    },
    "ev_sound": {
        "ES": "Sonido de respiración"
    },
    "ev_soundD": {
        "ES": "Reproduce una respiración (requiere configurar Sonidos)."
    },
    "ev_headshot": {
        "ES": "Primer plano centrado"
    },
    "ev_headshotD": {
        "ES": "Recorta un primer plano de la cabeza en cada activación; la espiral y el vaho se anclan a él (ignora la paginación)."
    },
    "ev_dualSound": {
        "ES": "Sonido doble"
    },
    "ev_dualSoundD": {
        "ES": "Superpone a la voz un sonido activador (péndulo, etc.) de la categoría Hipnosis."
    },
    "ev_emote": {
        "ES": "Emote de estado"
    },
    "ev_emoteD": {
        "ES": "Envía una acción al activarse para que las demás vean tu estado."
    },
    "climaxModeD": {
        "ES": "«Al llegar al orgasmo» solo quiebra la pantalla con un orgasmo real de BC; «Cada activación» lo hace con toda hipnosis."
    },
    "climaxEvery": {
        "ES": "Cada activación"
    },
    "climaxOrgasm": {
        "ES": "Al llegar al orgasmo"
    },
    "textsHint": {
        "ES": "Una frase por línea.\n$me = persona hipnotizada; $n = salto de línea (danmaku/sombra);\nlas líneas de estado que empiezan por $a se envían como Acción."
    },
    "hypnoTextD": {
        "ES": "Narración para danmaku/sombra; se usa con «listen to me» de BCX y solo la ve la persona hipnotizada."
    },
    "hypnoTextPh": {
        "ES": "p. ej., $me, muy bien…$nrelájate…"
    },
    "statusMsgD": {
        "ES": "Mensaje elegido al azar al activarse. Prefijo $a = Acción (sistema), $c = Chat (habla normal, p. ej. gemidos); sin prefijo = Emote."
    },
    "statusMsgPh": {
        "ES": "p. ej., $a La mente de $me se nubla / $c ah… mmh…"
    },
    "triggerWordsD": {
        "ES": "Una por línea. La hipnosis se activa si el chat contiene alguna (la opción «listen to me» de BCX siempre funciona)."
    },
    "triggerWordsPh": {
        "ES": "p. ej., hipnosis  duerme"
    },
    "soundsHint": {
        "ES": "Pega una URL o «Sube» un archivo local en cada ranura. ▶ escucha, ✕ borra y «Otro» elige de la biblioteca derecha. Vacío = predeterminado."
    },
    "sndCat_hypno": {
        "ES": "Hipnosis"
    },
    "sndCat_voice": {
        "ES": "Hipnosis 2"
    },
    "sndCat_climax": {
        "ES": "Clímax"
    },
    "sndCat_depth": {
        "ES": "Profundidad"
    },
    "sndSlotHead": {
        "ES": "Sonidos de {name} (máx. {max})"
    },
    "sndDefaultPh": {
        "ES": "(predeterminado) {file}"
    },
    "sndUnsetPh": {
        "ES": "Sin asignar — URL / Subir / Otro"
    },
    "sndLocalName": {
        "ES": "Sonido local"
    },
    "defaultTexts": {
        "ES": "Relájate… relájate…\nTu mente se está durmiendo\nEscucha mi voz\nNo necesitas pensar\nMás y más profundo\nObedecer se siente bien\nHúndete…\nBuena chica… buena chica…"
    },
    "defaultEmotes": {
        "ES": "La mente de $me se nubla\nLos ojos de $me quedan vacíos…\nLa consciencia de $me se hunde\n$me se balancea, aturdida\nLa expresión de $me queda ausente"
    },
    "prefButton": {
        "ES": "Ajustes de HSC"
    }
};
    var MSG = {
    "hs_enterForced": {
        "ES": "La mente de {0} se erosiona sin descanso; su mirada se vacía cada vez más, hasta hundirse por completo en el trance."
    },
    "hs_forcedIdle": {
        "ES": "{0} mira al vacío con ojos huecos. Sus labios tiemblan como si quisiera hablar, pero no emite sonido: no responde, como una marioneta bajo control absoluto."
    },
    "hs_exitForced": {
        "ES": "Al cabo de un rato, la erosión se retira lentamente de la mente de {0}; un débil brillo regresa a sus ojos mientras recupera la consciencia."
    },
    "hs_thinking": {
        "ES": "{0} se detiene, aturdida, y piensa un instante…"
    },
    "hs_blank": {
        "ES": "{0} se queda inmóvil y ausente, sin decir nada"
    },
    "hs_pause": {
        "ES": "{0} vacila un instante antes de hablar"
    },
    "hs_intercept": {
        "ES": "{0} quiere decir algo, pero el pensamiento se desvanece al instante"
    },
    "hs_lewd": {
        "ES": "La mente de {0} ya solo alberga pensamientos lascivos"
    },
    "hs_lewdFallback": {
        "ES": "{0} empieza a masturbarse involuntariamente…"
    },
    "l10n_test": {
        "ES": "[Prueba de traducción] HSC ha localizado al instante el mensaje de {0} ✅"
    }
};
    if (L.__Sys_i18n__ && L.__Sys_i18n__.register) L.__Sys_i18n__.register('HSC', UI);
    if (L.__Sys_L10N__ && L.__Sys_L10N__.register) L.__Sys_L10N__.register('HSC', MSG);
})();
