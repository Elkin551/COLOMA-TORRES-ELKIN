import { db } from "./firebase-config.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
// ============================================
// CHATBOT AVANZADO DE SOPORTE TÉCNICO SOTONET
// ============================================

class SoporteTecnicoAvanzado {
    constructor() {
        this.ticketActual = null;
        this.problemaActual = null;
        this.pasoActual = 0;
        this.respuestasUsuario = {};
        this.inicializar();
    }

    inicializar() {
        this.mostrarBienvenida();
        this.configurarEventos();
    }

    configurarEventos() {
        const inputPregunta = document.getElementById('pregunta');
        if (inputPregunta) {
            inputPregunta.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.enviarMensaje();
            });
        }
    }

    // ============================================
    // MENSAJE DE BIENVENIDA
    // ============================================

    mostrarBienvenida() {
        const mensajesDiv = document.getElementById('mensajes');
        mensajesDiv.innerHTML = '';
        
        const bienvenida = `
            <div class="mensaje mensaje-bot">
                <p>👋 ¡Bienvenido a SOTONET Soporte Técnico!</p>
            </div>
            <div class="mensaje mensaje-bot">
                <p>🔧 Soy tu asistente técnico especializado. Puedo ayudarte a diagnosticar y resolver problemas de conexión de internet.

¿Cuál es tu problema hoy?</p>
            </div>
        `;
        
        mensajesDiv.innerHTML = bienvenida;
        this.mostrarOpcionesProblemas();
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

    mostrarOpcionesProblemas() {
        const inputArea = document.querySelector('.chat-input-area');
        
        const opcionesHTML = `
            <div class="opciones-soporte">
                <p class="titulo-opciones">Selecciona tu problema:</p>
                <div class="grid-opciones-soporte">
                    <button class="opcion-soporte" onclick="soporte.seleccionarProblema('conexion')">
                        <i class="fas fa-wifi"></i>
                        <span>Sin Conexión</span>
                    </button>
                    <button class="opcion-soporte" onclick="soporte.seleccionarProblema('lento')">
                        <i class="fas fa-snail"></i>
                        <span>Internet Lento</span>
                    </button>
                    <button class="opcion-soporte" onclick="soporte.seleccionarProblema('ont')">
                        <i class="fas fa-server"></i>
                        <span>ONT Luz Roja</span>
                    </button>
                    <button class="opcion-soporte" onclick="soporte.seleccionarProblema('congelado')">
                        <i class="fas fa-snowflake"></i>
                        <span>Equipo Congelado</span>
                    </button>
                    <button class="opcion-soporte" onclick="soporte.seleccionarProblema('router')">
                        <i class="fas fa-router"></i>
                        <span>Problema Router</span>
                    </button>
                    <button class="opcion-soporte" onclick="soporte.seleccionarProblema('otro')">
                        <i class="fas fa-question-circle"></i>
                        <span>Otro Problema</span>
                    </button>
                </div>
            </div>
        `;

        // Crear contenedor para opciones si no existe
        let opcionesDiv = document.querySelector('.opciones-soporte');
        if (!opcionesDiv) {
            const contenedor = document.createElement('div');
            contenedor.innerHTML = opcionesHTML;
            inputArea.parentElement.insertBefore(contenedor.firstElementChild, inputArea);
        }
    }

    ocultarOpcionesProblemas() {
        const opciones = document.querySelector('.opciones-soporte');
        if (opciones) {
            opciones.style.display = 'none';
        }
    }

    // ============================================
    // BASE DE DIAGNÓSTICO
    // ============================================

    obtenerDiagnostico(problema) {
        const diagnosticos = {
            conexion: {
                nombre: 'Sin Conexión a Internet',
                preguntas: [
                    {
                        id: 'luz_ont',
                        pregunta: '¿Qué luz tiene tu ONT (aparato blanco de la fibra)?',
                        opciones: [
                            { id: 'sin_luz', texto: '❌ No tiene luz (apagado)' },
                            { id: 'luz_roja', texto: '🔴 Luz roja' },
                            { id: 'luz_verde', texto: '🟢 Luz verde' },
                            { id: 'parpadea', texto: '🟡 Parpadea (rojo/verde)' }
                        ]
                    }
                ],
                soluciones: {
                    sin_luz: {
                        titulo: '⚡ Diagnóstico: Sin Alimentación Eléctrica',
                        pasos: [
                            'Verifica que el cable de poder esté conectado correctamente al ONT',
                            'Intenta conectar el ONT en otro tomacorriente diferente',
                            'Si tienes un regulador de voltaje, intenta sin él',
                            'Desconecta durante 30 segundos y vuelve a conectar',
                            'Si aún no enciende, es probable que el ONT esté dañado'
                        ],
                        accion: 'revisar',
                        prioridad: 'alta'
                    },
                    luz_roja: {
                        titulo: '🔴 Diagnóstico: Ruptura de Fibra Óptica',
                        pasos: [
                            '⚠️ La luz ROJA significa que NO hay señal de fibra',
                            'Verifica que el cable amarillo de fibra esté bien conectado en el ONT',
                            'Si está suelto, conéctalo firmemente',
                            'Revisa visualmente si el cable está dañado, cortado o aplastado',
                            'Si todo se ve bien, intenta desconectar el ONT 1 minuto',
                            'Reconecta y espera 5 minutos a que sincronice',
                            'Si la luz sigue ROJA, necesitas técnico (probable ruptura de fibra)'
                        ],
                        accion: 'tecnico',
                        prioridad: 'alta'
                    },
                    luz_verde: {
                        titulo: '🟢 Diagnóstico: ONT Bien, Problema en Router/Cables',
                        pasos: [
                            '✓ El ONT está funcionando correctamente',
                            'Verifica que el cable Ethernet gris esté conectado del ONT al Router',
                            'Desconecta el cable 10 segundos y reconéctalo',
                            'Verifica que el cable NO esté dañado',
                            'Reinicia el Router: desconecta 2 MINUTOS (importante)',
                            'Reconecta y espera 5 minutos a que encienda completamente',
                            'Si no funciona, prueba conectar directamente a la computadora'
                        ],
                        accion: 'revisar',
                        prioridad: 'media'
                    },
                    parpadea: {
                        titulo: '🟡 Diagnóstico: Sincronización en Progreso',
                        pasos: [
                            '⏳ El ONT está intentando sincronizarse con la red',
                            'Espera MÍNIMO 5-10 minutos (no toques nada)',
                            'Durante este tiempo, NO desconectes ni reinicies',
                            'Si después de 10 minutos sigue igual, reinicia',
                            'Desconecta el ONT del poder por 1 minuto',
                            'Reconecta y espera nuevamente 5 minutos',
                            'Si vuelve a parpadear, contacta soporte'
                        ],
                        accion: 'esperar',
                        prioridad: 'baja'
                    }
                }
            },

            lento: {
                nombre: 'Internet Lento',
                preguntas: [
                    {
                        id: 'velocidad_conocida',
                        pregunta: '¿Conoces el resultado de una prueba de velocidad?',
                        opciones: [
                            { id: 'no_hice', texto: 'No, no he hecho prueba' },
                            { id: 'mucho_menos', texto: 'Sí, mucho menos que mi plan' },
                            { id: 'poco_menos', texto: 'Sí, un poco menos' },
                            { id: 'igual', texto: 'Sí, igual a mi plan' }
                        ]
                    }
                ],
                soluciones: {
                    no_hice: {
                        titulo: '📊 Diagnóstico: Necesitamos Medir tu Velocidad',
                        pasos: [
                            '1️⃣ Abre tu navegador (Chrome, Firefox, Edge)',
                            '2️⃣ Ve a: www.speedtest.net',
                            '3️⃣ Haz clic en el botón "GO" grande',
                            '4️⃣ Espera a que termine (unos 30 segundos)',
                            '5️⃣ Anota la velocidad de DESCARGA (Download)',
                            '6️⃣ Tu plan SOTONET es de 120 Mbps',
                            '7️⃣ Si es MENOS de 100 Mbps, hay problema',
                            '8️⃣ Si es MÁS de 100 Mbps, funciona correctamente'
                        ],
                        accion: 'revisar',
                        prioridad: 'media'
                    },
                    mucho_menos: {
                        titulo: '⚠️ Diagnóstico: Problema Crítico de Velocidad',
                        pasos: [
                            '🔴 La velocidad está muy por debajo de lo normal',
                            'Verifica que no haya MUCHOS dispositivos conectados',
                            'Desconecta temporalmente: descargas, videojuegos, videos',
                            'Intenta conectar POR CABLE ETHERNET (no WiFi)',
                            'Si el cable da mejor velocidad = problema de WiFi',
                            'Si también va lento por cable = problema de línea',
                            'Reinicia el router: desconecta 2 minutos',
                            'Si persiste, necesita revisión técnica'
                        ],
                        accion: 'revisar',
                        prioridad: 'alta'
                    },
                    poco_menos: {
                        titulo: '✓ Diagnóstico: Variación Normal',
                        pasos: [
                            'Las pequeñas variaciones (5-10%) son NORMALES',
                            'Esto ocurre por: hora del día, congestión de red, otros usuarios',
                            'Para mejorar la velocidad:',
                            '✓ Usa conexión POR CABLE en lugar de WiFi',
                            '✓ Desconecta otros dispositivos que no uses',
                            '✓ Cierra descargas en segundo plano',
                            '✓ Reinicia el router cada 2-3 días',
                            'Si baja aún más, contacta soporte'
                        ],
                        accion: 'monitor',
                        prioridad: 'baja'
                    },
                    igual: {
                        titulo: '✅ Diagnóstico: Todo Funciona Correctamente',
                        pasos: [
                            '🎉 Tu velocidad es EXACTAMENTE la esperada',
                            'Tu conexión está trabajando al 100%',
                            'Si algo se siente lento, puede ser:',
                            '• Sitios web lentos (no es culpa de tu internet)',
                            '• Muchas pestañas o programas abiertos',
                            '• Tu computadora necesita actualización',
                            'Si necesitas más velocidad, puedes contratar un plan superior'
                        ],
                        accion: 'info',
                        prioridad: 'baja'
                    }
                }
            },

            ont: {
                nombre: 'ONT con Luz Roja',
                preguntas: [],
                soluciones: {
                    default: {
                        titulo: '🔴 Diagnóstico: Problema de Fibra Óptica',
                        pasos: [
                            'La luz ROJA = NO HAY SEÑAL DE FIBRA',
                            'Causas probables:',
                            '1. Cable de fibra desconectado o suelto',
                            '2. Ruptura en el cable de fibra',
                            '3. ONT con falla de hardware',
                            '',
                            'QUÉ PUEDES HACER:',
                            '✓ Verifica que el cable AMARILLO esté bien conectado',
                            '✓ Desconecta 1 minuto y reconecta',
                            '✓ Revisa que no esté cortado o dañado',
                            '',
                            'SI PERSISTE LA LUZ ROJA:',
                            '⚠️ Es probable que haya ruptura en la línea',
                            '📞 Necesita técnico para revisar la fibra'
                        ],
                        accion: 'tecnico',
                        prioridad: 'alta'
                    }
                }
            },

            congelado: {
                nombre: 'Equipo Congelado',
                preguntas: [
                    {
                        id: 'que_se_congela',
                        pregunta: '¿Qué se congela?',
                        opciones: [
                            { id: 'router', texto: '🔌 El Router está congelado' },
                            { id: 'internet', texto: '🌐 Internet se corta/desconecta' },
                            { id: 'velocidad', texto: '📊 La velocidad va y viene' },
                            { id: 'paginas', texto: '⏳ Las páginas cargan lentamente' }
                        ]
                    }
                ],
                soluciones: {
                    router: {
                        titulo: '🔌 Diagnóstico: Router Congelado - Necesita Reinicio',
                        pasos: [
                            'MÉTODO CORRECTO DE REINICIO:',
                            '1️⃣ Desconecta el cable de poder del router',
                            '2️⃣ ESPERA 2 MINUTOS (es IMPORTANTE esperar)',
                            '3️⃣ Reconecta el cable de poder',
                            '4️⃣ ESPERA 5 MINUTOS a que inicie completamente',
                            '5️⃣ Verifica que todas las luces estén estables (no parpadeen)',
                            '',
                            'SI SIGUE CONGELÁNDOSE:',
                            '• El router está MUY CALIENTE',
                            '• Colócalo en lugar VENTILADO',
                            '• No lo tapes ni cierres en mueble',
                            '• Si persiste, necesita reemplazo'
                        ],
                        accion: 'reinicio',
                        prioridad: 'alta'
                    },
                    internet: {
                        titulo: '⏹️ Diagnóstico: Desconexiones Intermitentes',
                        pasos: [
                            'POSIBLES CAUSAS:',
                            '1. Router sobrecalentado',
                            '2. Demasiados dispositivos conectados',
                            '3. Interferencia de WiFi',
                            '4. Problema en la línea SOTONET',
                            '',
                            'QUÉ HACER:',
                            '✓ Reinicia el router (ver paso anterior)',
                            '✓ Desconecta dispositivos que no uses',
                            '✓ Coloca el router en lugar ventilado',
                            '✓ Aleja el router de microondas y teléfonos',
                            '✓ Usa conexión por CABLE en lugar de WiFi',
                            '',
                            'SI PERSISTE:',
                            '📞 Contacta a soporte técnico'
                        ],
                        accion: 'revisar',
                        prioridad: 'media'
                    },
                    velocidad: {
                        titulo: '📊 Diagnóstico: Velocidad Inestable',
                        pasos: [
                            'Las variaciones pueden ser por:',
                            '1. Muchos dispositivos usando internet simultáneamente',
                            '2. Descargas automáticas en segundo plano',
                            '3. Router necesita reinicio',
                            '4. Problema en la red SOTONET',
                            '',
                            'SOLUCIONES:',
                            '✓ Cierra descargas y actualizaciones',
                            '✓ Desconecta dispositivos innecesarios',
                            '✓ Usa conexión por CABLE',
                            '✓ Reinicia el router',
                            '',
                            'MONITOREA:',
                            '📊 Si es consistente, reporta a soporte'
                        ],
                        accion: 'monitor',
                        prioridad: 'media'
                    },
                    paginas: {
                        titulo: '⏳ Diagnóstico: Carga Lenta de Páginas',
                        pasos: [
                            '⚠️ IMPORTANTE: Esto podría NO ser culpa de tu internet',
                            '',
                            'VERIFICA TU CONEXIÓN:',
                            '1. Ve a www.speedtest.net',
                            '2. Realiza una prueba de velocidad',
                            '',
                            'SI LA VELOCIDAD ES RÁPIDA (>100 Mbps):',
                            '✓ El problema está en los sitios web',
                            '✓ Prueba otro navegador',
                            '✓ Limpia caché y cookies',
                            '✓ Los sitios web pueden estar lentos',
                            '',
                            'SI LA VELOCIDAD ES LENTA (<50 Mbps):',
                            '✓ Reinicia el router',
                            '✓ Usa conexión por cable',
                            '✓ Desconecta otros dispositivos',
                            '✓ Contacta a soporte si persiste'
                        ],
                        accion: 'revisar',
                        prioridad: 'baja'
                    }
                }
            },

            router: {
                nombre: 'Problema con Router',
                preguntas: [
                    {
                        id: 'problema_especifico',
                        pregunta: '¿Cuál es el problema específico?',
                        opciones: [
                            { id: 'no_enciende', texto: '❌ No enciende o sin luz' },
                            { id: 'sin_wifi', texto: '📶 No hay WiFi disponible' },
                            { id: 'wifi_lento', texto: '📡 WiFi funciona pero muy lento' },
                            { id: 'no_conecta', texto: '🔐 No puedo conectarme al WiFi' }
                        ]
                    }
                ],
                soluciones: {
                    no_enciende: {
                        titulo: '❌ Diagnóstico: Router Sin Energía',
                        pasos: [
                            'VERIFICA:',
                            '✓ Que el cable de poder esté conectado correctamente',
                            '✓ Que el tomacorriente funcione (prueba otro aparato)',
                            '✓ Si el router tiene botón ON/OFF, verifica que esté encendido',
                            '✓ Desconecta y reconecta después de 30 segundos',
                            '',
                            'SI AÚN NO ENCIENDE:',
                            '⚠️ Probable falla en la fuente de poder',
                            '⚠️ El router necesita reemplazo',
                            '📞 Contacta a SOTONET para reemplazo'
                        ],
                        accion: 'tecnico',
                        prioridad: 'alta'
                    },
                    sin_wifi: {
                        titulo: '📶 Diagnóstico: WiFi Desactivado',
                        pasos: [
                            'El WiFi podría estar apagado:',
                            '',
                            'BUSCA EN TU ROUTER:',
                            '✓ Un botón pequeño que dice "WiFi" (mantén presionado 3 segundos)',
                            '✓ Una luz que indica WiFi activo',
                            '✓ Prueba presionar ese botón',
                            '',
                            'VERIFICA EN TU DISPOSITIVO:',
                            '✓ Ve a ajustes de WiFi',
                            '✓ Busca la red WiFi del router (nombre del router)',
                            '',
                            'SI NO APARECE:',
                            '1. Reinicia el router (desconecta 2 minutos)',
                            '2. Espera 5 minutos a que inicie',
                            '3. Si aún no aparece, es falla de hardware',
                            '📞 Solicita reemplazo'
                        ],
                        accion: 'revisar',
                        prioridad: 'media'
                    },
                    wifi_lento: {
                        titulo: '📡 Diagnóstico: Señal WiFi Débil o Interferencia',
                        pasos: [
                            'WiFi es más lento que cable por:',
                            '1. Distancia al router',
                            '2. Obstáculos (paredes, metales)',
                            '3. Interferencia de otros routers',
                            '',
                            'MEJORA TU SEÑAL:',
                            '✓ Acerca tu dispositivo más al router',
                            '✓ Coloca el router en lugar CENTRAL y alto',
                            '✓ Aleja el router de: microondas, teléfonos, metales',
                            '✓ Intenta conectar por CABLE ETHERNET (siempre más rápido)',
                            '✓ Si el router permite, usa banda 5GHz (más rápida)',
                            '',
                            'RECUERDA:',
                            '📌 Cable Ethernet SIEMPRE será más rápido que WiFi'
                        ],
                        accion: 'revisar',
                        prioridad: 'baja'
                    },
                    no_conecta: {
                        titulo: '🔐 Diagnóstico: Problema de Conexión WiFi',
                        pasos: [
                            'PASOS PARA CONECTARTE:',
                            '1. En tu celular/computadora: Ajustes > WiFi',
                            '2. Busca el nombre de tu router en la lista',
                            '3. Selecciona y haz clic en "Conectar"',
                            '4. Ingresa la CONTRASEÑA (está en el router)',
                            '',
                            'NO SABES LA CONTRASEÑA?:',
                            '✓ Mira debajo o atrás del router',
                            '✓ Generalmente dice "WiFi Password"',
                            '✓ Usuario: admin | Contraseña: admin (default)',
                            '✓ Si no funciona, reinicia el router',
                            '',
                            'SI NO APARECE EL WiFi:',
                            '✓ Verifica que el WiFi esté activado (ver arriba)',
                            '✓ Reinicia el router',
                            '✓ Si persiste, es falla de hardware'
                        ],
                        accion: 'revisar',
                        prioridad: 'media'
                    }
                }
            },

            otro: {
                nombre: 'Otro Problema',
                preguntas: [],
                soluciones: {
                    default: {
                        titulo: '🔍 Cuéntame tu problema',
                        pasos: [
                            'Por favor, describe con detalle:',
                            '1. ¿Cuál es el problema exacto?',
                            '2. ¿Cuándo empezó?',
                            '3. ¿Qué intentaste para solucionarlo?',
                            '4. ¿Tu ONT tiene luz verde?',
                            '5. ¿Tu router enciende?',
                            '',
                            'Con esta información podré ayudarte mejor'
                        ],
                        accion: 'recopilar',
                        prioridad: 'media'
                    }
                }
            }
        };

        return diagnosticos[problema] || null;
    }

    // ============================================
    // SELECCIONAR PROBLEMA
    // ============================================

    seleccionarProblema(problema) {
        this.problemaActual = problema;
        this.ocultarOpcionesProblemas();

        const diagnostico = this.obtenerDiagnostico(problema);
        if (!diagnostico) {
            this.agregarMensajeBot('❌ Lo siento, no encontré información sobre ese problema.');
            return;
        }

        this.crearTicket(problema, diagnostico.nombre);
        this.agregarMensajeBot(`🔍 Analizando tu problema: ${diagnostico.nombre}\n\nVoy a ayudarte paso a paso...`);

        setTimeout(() => {
            if (diagnostico.preguntas && diagnostico.preguntas.length > 0) {
                this.mostrarPregunta(diagnostico.preguntas[0]);
            } else {
                this.mostrarSolucion(problema, 'default');
            }
        }, 1000);
    }

    // ============================================
    // MOSTRAR PREGUNTAS
    // ============================================

    mostrarPregunta(pregunta) {
        this.agregarMensajeBot(pregunta.pregunta);

        const mensajesDiv = document.getElementById('mensajes');
        const botonesDiv = document.createElement('div');
        botonesDiv.className = 'opciones-respuesta';
        
        botonesDiv.innerHTML = pregunta.opciones
            .map(opcion => `
                <button class="btn-respuesta" onclick="soporte.seleccionarRespuesta('${opcion.id}', '${pregunta.id}')">
                    ${opcion.texto}
                </button>
            `)
            .join('');
        
        mensajesDiv.appendChild(botonesDiv);
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

    seleccionarRespuesta(respuestaId, preguntaId) {
        // Guardar respuesta
        this.respuestasUsuario[preguntaId] = respuestaId;

        // Mostrar respuesta del usuario
        const pregunta = this.obtenerDiagnostico(this.problemaActual).preguntas.find(p => p.id === preguntaId);
        const opcionSeleccionada = pregunta.opciones.find(o => o.id === respuestaId);
        this.agregarMensajeSoporte(opcionSeleccionada.texto);

        // Mostrar solución
        setTimeout(() => {
            this.mostrarSolucion(this.problemaActual, respuestaId);
        }, 500);
    }

    // ============================================
    // MOSTRAR SOLUCIÓN
    // ============================================

    mostrarSolucion(problema, respuestaId) {
        const diagnostico = this.obtenerDiagnostico(problema);
        const solucion = diagnostico.soluciones[respuestaId] || diagnostico.soluciones['default'];

        if (!solucion) {
            this.agregarMensajeBot('❌ No encontré una solución');
            return;
        }

        // Guardar información del ticket
        this.ticketActual.diagnostico = solucion.titulo;
        this.ticketActual.pasos = solucion.pasos;
        this.ticketActual.prioridad = solucion.prioridad;
        this.ticketActual.accion = solucion.accion;

        // Mostrar solución formateada
        const solucionFormato = `
${solucion.titulo}

${solucion.pasos.map((paso, i) => `${paso}`).join('\n')}
        `;

        this.agregarMensajeBot(solucionFormato);

        // Mostrar opciones de seguimiento
        setTimeout(() => {
            this.mostrarSeguimiento(solucion.accion);
        }, 1500);
    }

    // ============================================
    // SEGUIMIENTO
    // ============================================

    mostrarSeguimiento(accion) {
        const mensajesDiv = document.getElementById('mensajes');
        const seguimientoDiv = document.createElement('div');
        seguimientoDiv.className = 'seguimiento-soporte';

        let contenido = '';

        if (accion === 'tecnico') {
            contenido = `
                <p class="pregunta-seguimiento">💬 ¿Necesitas hablar con un técnico ahora?</p>
                <button class="btn-seguimiento" onclick="soporte.mostrarFormularioTecnico()">
                    👨‍🔧 Sí, Solicitar Técnico
                </button>
                <button class="btn-seguimiento" onclick="soporte.otroProblema()">
                    🔄 Otro Problema
                </button>
            `;
        } else if (accion === 'revisar') {
            contenido = `
                <p class="pregunta-seguimiento">✅ ¿Lograste resolver el problema?</p>
                <button class="btn-seguimiento" onclick="soporte.problemResolved()">
                    ✓ Sí, ¡Funcionó!
                </button>
                <button class="btn-seguimiento" onclick="soporte.problemNotResolved()">
                    ✗ No, Aún No
                </button>
            `;
        } else if (accion === 'esperar') {
            contenido = `
                <p class="pregunta-seguimiento">⏳ Cuéntame cuando hayas esperado</p>
                <button class="btn-seguimiento" onclick="soporte.problemResolved()">
                    ✓ Ya espera, ¡Funciona!
                </button>
                <button class="btn-seguimiento" onclick="soporte.problemNotResolved()">
                    ✗ Sigue igual
                </button>
            `;
        } else if (accion === 'reinicio') {
            contenido = `
                <p class="pregunta-seguimiento">♻️ Realiza el reinicio exacto y cuéntame</p>
                <button class="btn-seguimiento" onclick="soporte.problemResolved()">
                    ✓ Hecho, ¡Funciona!
                </button>
                <button class="btn-seguimiento" onclick="soporte.problemNotResolved()">
                    ✗ Sigue igual
                </button>
            `;
        } else if (accion === 'monitor') {
            contenido = `
                <p class="pregunta-seguimiento">📊 Monitorea y contacta si persiste</p>
                <button class="btn-seguimiento" onclick="soporte.mostrarBienvenida()">
                    🏠 Volver al Inicio
                </button>
            `;
        } else {
            contenido = `
                <p class="pregunta-seguimiento">💬 ¿Necesitas más ayuda?</p>
                <button class="btn-seguimiento" onclick="soporte.mostrarBienvenida()">
                    🏠 Volver al Inicio
                </button>
                <button class="btn-seguimiento" onclick="soporte.mostrarFormularioTecnico()">
                    👨‍🔧 Hablar con Técnico
                </button>
            `;
        }

        seguimientoDiv.innerHTML = contenido;
        mensajesDiv.appendChild(seguimientoDiv);
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

    problemResolved() {
        this.agregarMensajeSoporte('¡Sí, funcionó!');
        this.ticketActual.estado = 'resuelto';
        this.agregarMensajeBot('✅ ¡Excelente! Me alegra mucho haber podido ayudarte.\n\n📞 Si el problema vuelve a ocurrir, no dudes en contactarme.\n\n🌟 Gracias por usar SOTONET Soporte');
        
        setTimeout(() => {
            const mensajesDiv = document.getElementById('mensajes');
            const finDiv = document.createElement('div');
            finDiv.className = 'fin-soporte';
            finDiv.innerHTML = `
                <button class="btn-seguimiento" onclick="soporte.mostrarBienvenida()">
                    🏠 Volver al Inicio
                </button>
            `;
            mensajesDiv.appendChild(finDiv);
            mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
        }, 1000);
    }

    problemNotResolved() {
        this.agregarMensajeSoporte('No, aún no funciona');
        this.agregarMensajeBot('😔 Entiendo. Tenemos dos opciones:\n\n1️⃣ Intentar otra solución\n2️⃣ Contactar a un técnico especializado\n\n¿Cuál prefieres?');
        
        const mensajesDiv = document.getElementById('mensajes');
        const opcionesDiv = document.createElement('div');
        opcionesDiv.className = 'opciones-respuesta';
        opcionesDiv.innerHTML = `
            <button class="btn-respuesta" onclick="soporte.mostrarBienvenida()">🔍 Otra Solución</button>
            <button class="btn-respuesta" onclick="soporte.mostrarFormularioTecnico()">👨‍🔧 Técnico Ahora</button>
        `;
        mensajesDiv.appendChild(opcionesDiv);
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

    otroProblema() {
        this.agregarMensajeSoporte('Tengo otro problema');
        this.ticketActual.estado = 'escalado';
        this.mostrarBienvenida();
    }

    // ============================================
    // FORMULARIO TÉCNICO
    // ============================================

    mostrarFormularioTecnico() {
        const mensajesDiv = document.getElementById('mensajes');
        const formularioDiv = document.createElement('div');
        formularioDiv.className = 'formulario-tecnico';
        formularioDiv.innerHTML = `
            <h4>📋 Información para el Técnico</h4>
            <div class="form-group">
                <label>Nombre Completo:</label>
                <input type="text" id="nombreTecnico" placeholder="Tu nombre">
            </div>
            <div class="form-group">
                <label>Teléfono:</label>
                <input type="tel" id="telefonoTecnico" placeholder="Tu teléfono">
            </div>
            <div class="form-group">
                <label>Número de Cliente (opcional):</label>
                <input type="text" id="numCliente" placeholder="Tu número de cliente">
            </div>
            <div class="form-group">
                <label>¿Cuándo prefieres que te contacte?</label>
                <select id="horarioTecnico">
                    <option>Cualquier momento</option>
                    <option>Mañana (8-12)</option>
                    <option>Tarde (12-17)</option>
                    <option>Noche (17-21)</option>
                </select>
            </div>
            <button class="btn-enviar-form" onclick="soporte.enviarFormularioTecnico()">
                📞 Solicitar Técnico
            </button>
        `;
        mensajesDiv.appendChild(formularioDiv);
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

        async enviarFormularioTecnico() {
        const nombre = document.getElementById('nombreTecnico').value;
        const telefono = document.getElementById('telefonoTecnico').value;
        const numCliente = document.getElementById('numCliente').value;
        const horario = document.getElementById('horarioTecnico').value;

        if (!nombre || !telefono) {
            alert('⚠️ Por favor completa nombre y teléfono');
            return;
        }

        // Datos locales del ticket
        this.ticketActual.cliente = nombre;
        this.ticketActual.telefono = telefono;
        this.ticketActual.numCliente = numCliente;
        this.ticketActual.horario = horario;
        this.ticketActual.estado = 'escalado_a_tecnico';

        // --- INICIO DE CÓDIGO PARA GUARDAR EN FIREBASE ---
        try {
            await addDoc(collection(db, "tickets_soporte"), {
                ticket_id: this.ticketActual.id,
                fecha: new Date().toLocaleString(),
                cliente: nombre,
                telefono: telefono,
                numero_cliente: numCliente,
                horario_preferido: horario,
                problema: this.ticketActual.problema,
                diagnostico_bot: this.ticketActual.diagnostico,
                estado: "Pendiente"
            });
            console.log("🔥 Ticket guardado exitosamente en Firebase");
        } catch (error) {
            console.error("❌ Error al guardar el ticket: ", error);
        }
        // --- FIN DE CÓDIGO PARA GUARDAR EN FIREBASE ---

        this.agregarMensajeBot(`✅ ¡Perfecto ${nombre}!\n\n📞 Nos contactaremos al ${telefono}\n📋 Ticket: ${this.ticketActual.id}\n\nUn técnico te llamará en ${horario.toLowerCase()}\n\n¡Gracias por usar SOTONET Soporte! 🙏`);

        setTimeout(() => {
            const mensajesDiv = document.getElementById('mensajes');
            const finDiv = document.createElement('div');
            finDiv.className = 'fin-soporte';
            finDiv.innerHTML = `
                <button class="btn-seguimiento" onclick="soporte.mostrarBienvenida()">
                    🏠 Volver al Inicio
                </button>
            `;
            mensajesDiv.appendChild(finDiv);
            mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
        }, 1500);
        
    }

    // ============================================
    // TICKET Y MENSAJES
    // ============================================

    crearTicket(problema, nombre) {
        this.ticketActual = {
            id: 'TKT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            fecha: new Date().toLocaleString(),
            problema: nombre,
            estado: 'diagnosticando',
            cliente: 'No especificado',
            diagnostico: '',
            pasos: [],
            prioridad: 'media',
            accion: 'info'
        };

        // Mostrar ticket
        const inputArea = document.querySelector('.chat-input-area');
        const ticketHTML = `
            <div class="ticket-badge">
                <span>🎟️ Ticket: ${this.ticketActual.id}</span>
                <span>Estado: ${this.ticketActual.estado}</span>
            </div>
        `;
        let ticketDiv = inputArea.querySelector('.ticket-badge');
        if (!ticketDiv) {
            const div = document.createElement('div');
            div.innerHTML = ticketHTML;
            inputArea.parentElement.insertBefore(div.firstElementChild, inputArea);
        } else {
            ticketDiv.outerHTML = ticketHTML;
        }
    }

    agregarMensajeSoporte(texto) {
        const mensajesDiv = document.getElementById('mensajes');
        const mensajeDiv = document.createElement('div');
        mensajeDiv.className = 'mensaje mensaje-usuario';
        mensajeDiv.innerHTML = `<p>${texto}</p>`;
        mensajesDiv.appendChild(mensajeDiv);
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

    agregarMensajeBot(texto) {
        const mensajesDiv = document.getElementById('mensajes');
        const mensajeDiv = document.createElement('div');
        mensajeDiv.className = 'mensaje mensaje-bot';
        mensajeDiv.innerHTML = `<p>${texto.replace(/\n/g, '<br>')}</p>`;
        mensajesDiv.appendChild(mensajeDiv);
        mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
    }

    enviarMensaje() {
        const input = document.getElementById('pregunta');
        const texto = input.value.trim();

        if (!texto) return;

        this.agregarMensajeSoporte(texto);
        input.value = '';

        // Respuesta contextual del bot
        setTimeout(() => {
            this.agregarMensajeBot('👀 Entiendo lo que dices.\n\n¿Necesitas que te ayude con diagnóstico de un problema específico o tienes otra consulta?');
            
            const mensajesDiv = document.getElementById('mensajes');
            const opcionesDiv = document.createElement('div');
            opcionesDiv.className = 'opciones-respuesta';
            opcionesDiv.innerHTML = `
                <button class="btn-respuesta" onclick="soporte.mostrarBienvenida()">🔍 Diagnóstico</button>
                <button class="btn-respuesta" onclick="soporte.mostrarFormularioTecnico()">👨‍🔧 Técnico</button>
            `;
            mensajesDiv.appendChild(opcionesDiv);
            mensajesDiv.scrollTop = mensajesDiv.scrollHeight;
        }, 800);
    }
}

// ============================================
// VARIABLE GLOBAL Y FUNCIONES
// ============================================

// 1. Iniciamos el bot directamente (los módulos ya esperan a la página)
let soporte = new SoporteTecnicoAvanzado();
console.log('✅ Chatbot de Soporte Técnico Inicializado');

function responder() {
    soporte.enviarMensaje();
}

// Función para abrir/cerrar el chat
function toggleChat() {
    const chatBody = document.querySelector('.chat-body');
    if (chatBody.style.display === 'none' || chatBody.style.display === '') {
        chatBody.style.display = 'block';
    } else {
        chatBody.style.display = 'none';
    }
}

// Función para abrir el modal de planes
function mostrarDetalles(plan) {
    const modal = document.getElementById('modalDetalles');
    const titulo = document.getElementById('modalTitulo');
    const cuerpo = document.getElementById('modalCuerpo');
    
    // Capitalizar la primera letra del plan
    const planCapitalizado = plan.charAt(0).toUpperCase() + plan.slice(1);
    
    titulo.innerText = `Plan ${planCapitalizado}`;
    cuerpo.innerHTML = `<p>Estás a un paso de contratar nuestro increíble Plan ${planCapitalizado}. Por favor confirma tu selección.</p>`;
    
    // Mostrar el modal
    modal.style.display = 'block';
}

// Función para cerrar el modal
function cerrarModal() {
    const modal = document.getElementById('modalDetalles');
    modal.style.display = 'none';
}

// Función para el botón de contratar dentro del modal
function contratar() {
    alert('¡Gracias por elegir SOTONET! Te redirigiremos a un asesor por WhatsApp.');
    cerrarModal();
}

// Cerrar el modal si el usuario hace clic fuera de la caja
window.onclick = function(event) {
    const modal = document.getElementById('modalDetalles');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// 2. Exponer las funciones globalmente para que funcionen los clics
window.soporte = soporte;
window.responder = responder;
window.toggleChat = toggleChat;
window.mostrarDetalles = mostrarDetalles;
window.cerrarModal = cerrarModal;
window.contratar = contratar;