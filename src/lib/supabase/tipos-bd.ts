
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "actividad_administrativa": {
                  Row: {
                    "accion": string,"actor_id": string | null,"creado_en": string,"detalle": NonNullable<Json>,"entidad": string,"entidad_id": string | null,"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"actor_id"?: string | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"entidad": string,"entidad_id"?: string | null,"id"?: never
                  }
                  Update: {
                    "accion"?: string,"actor_id"?: string | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"entidad"?: string,"entidad_id"?: string | null,"id"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "actividad_administrativa_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"bloqueos_pistas": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"creado_por": string | null,"fin": string,"id": string,"inicio": string,"motivo": string | null,"pista_id": string,"tipo": Database["public"]['Enums']["tipo_bloqueo"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"creado_por"?: string | null,"fin": string,"id"?: string,"inicio": string,"motivo"?: string | null,"pista_id": string,"tipo"?: Database["public"]['Enums']["tipo_bloqueo"]
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"creado_por"?: string | null,"fin"?: string,"id"?: string,"inicio"?: string,"motivo"?: string | null,"pista_id"?: string,"tipo"?: Database["public"]['Enums']["tipo_bloqueo"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "bloqueos_pistas_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bloqueos_pistas_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    }
                  ]
                },"configuracion_club": {
                  Row: {
                    "actualizado_en": string,"antelacion_maxima_dias": number,"antelacion_minima_minutos": number,"confirmacion_automatica": boolean,"creado_en": string,"descripcion": string | null,"direccion": string,"duraciones_permitidas": (number)[],"email": string | null,"eslogan": string | null,"google_maps_url": string | null,"horas_minimas_cancelacion": number | null,"id": number,"indicaciones": string | null,"intervalo_inicio_minutos": number,"jugadores_por_reserva": number,"latitud": number | null,"longitud": number | null,"max_reservas_activas_cliente": number,"minutos_expiracion_pendiente": number,"modo_demo": boolean,"nombre": string,"pedir_nombres_jugadores": boolean,"reservas_habilitadas": boolean,"telefono": string | null,"telefono_confirmado": boolean,"texto_condiciones_reserva": string | null,"whatsapp": string | null,"zona_horaria": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"antelacion_maxima_dias"?: number,"antelacion_minima_minutos"?: number,"confirmacion_automatica"?: boolean,"creado_en"?: string,"descripcion"?: string | null,"direccion"?: string,"duraciones_permitidas"?: (number)[],"email"?: string | null,"eslogan"?: string | null,"google_maps_url"?: string | null,"horas_minimas_cancelacion"?: number | null,"id"?: number,"indicaciones"?: string | null,"intervalo_inicio_minutos"?: number,"jugadores_por_reserva"?: number,"latitud"?: number | null,"longitud"?: number | null,"max_reservas_activas_cliente"?: number,"minutos_expiracion_pendiente"?: number,"modo_demo"?: boolean,"nombre"?: string,"pedir_nombres_jugadores"?: boolean,"reservas_habilitadas"?: boolean,"telefono"?: string | null,"telefono_confirmado"?: boolean,"texto_condiciones_reserva"?: string | null,"whatsapp"?: string | null,"zona_horaria"?: string
                  }
                  Update: {
                    "actualizado_en"?: string,"antelacion_maxima_dias"?: number,"antelacion_minima_minutos"?: number,"confirmacion_automatica"?: boolean,"creado_en"?: string,"descripcion"?: string | null,"direccion"?: string,"duraciones_permitidas"?: (number)[],"email"?: string | null,"eslogan"?: string | null,"google_maps_url"?: string | null,"horas_minimas_cancelacion"?: number | null,"id"?: number,"indicaciones"?: string | null,"intervalo_inicio_minutos"?: number,"jugadores_por_reserva"?: number,"latitud"?: number | null,"longitud"?: number | null,"max_reservas_activas_cliente"?: number,"minutos_expiracion_pendiente"?: number,"modo_demo"?: boolean,"nombre"?: string,"pedir_nombres_jugadores"?: boolean,"reservas_habilitadas"?: boolean,"telefono"?: string | null,"telefono_confirmado"?: boolean,"texto_condiciones_reserva"?: string | null,"whatsapp"?: string | null,"zona_horaria"?: string
                  }
                  Relationships: [
                    
                  ]
                },"horarios_apertura": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"dia_semana": number,"hora_apertura": string,"hora_cierre": string,"id": string,"pista_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"dia_semana": number,"hora_apertura": string,"hora_cierre": string,"id"?: string,"pista_id"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"dia_semana"?: number,"hora_apertura"?: string,"hora_cierre"?: string,"id"?: string,"pista_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "horarios_apertura_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    }
                  ]
                },"horarios_especiales": {
                  Row: {
                    "actualizado_en": string,"cerrado": boolean,"creado_en": string,"fecha": string,"hora_apertura": string | null,"hora_cierre": string | null,"id": string,"motivo": string | null,"pista_id": string | null,"publico": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cerrado"?: boolean,"creado_en"?: string,"fecha": string,"hora_apertura"?: string | null,"hora_cierre"?: string | null,"id"?: string,"motivo"?: string | null,"pista_id"?: string | null,"publico"?: boolean
                  }
                  Update: {
                    "actualizado_en"?: string,"cerrado"?: boolean,"creado_en"?: string,"fecha"?: string,"hora_apertura"?: string | null,"hora_cierre"?: string | null,"id"?: string,"motivo"?: string | null,"pista_id"?: string | null,"publico"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "horarios_especiales_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    }
                  ]
                },"lista_espera": {
                  Row: {
                    "avisado_en": string | null,"creado_en": string,"fin": string,"id": string,"inicio": string,"perfil_id": string,"pista_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avisado_en"?: string | null,"creado_en"?: string,"fin": string,"id"?: string,"inicio": string,"perfil_id": string,"pista_id"?: string | null
                  }
                  Update: {
                    "avisado_en"?: string | null,"creado_en"?: string,"fin"?: string,"id"?: string,"inicio"?: string,"perfil_id"?: string,"pista_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lista_espera_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lista_espera_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    }
                  ]
                },"mensajes_contacto": {
                  Row: {
                    "creado_en": string,"email": string,"id": string,"leido": boolean,"mensaje": string,"nombre": string,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"email": string,"id"?: string,"leido"?: boolean,"mensaje": string,"nombre": string,"telefono"?: string | null
                  }
                  Update: {
                    "creado_en"?: string,"email"?: string,"id"?: string,"leido"?: boolean,"mensaje"?: string,"nombre"?: string,"telefono"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"noticias": {
                  Row: {
                    "actualizado_en": string,"autor_id": string | null,"categoria": Database["public"]['Enums']["categoria_noticia"],"contenido": string,"creado_en": string,"estado": Database["public"]['Enums']["estado_noticia"],"id": string,"imagen_ruta": string | null,"publicada_en": string | null,"resumen": string | null,"slug": string,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"categoria"?: Database["public"]['Enums']["categoria_noticia"],"contenido"?: string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_noticia"],"id"?: string,"imagen_ruta"?: string | null,"publicada_en"?: string | null,"resumen"?: string | null,"slug": string,"titulo": string
                  }
                  Update: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"categoria"?: Database["public"]['Enums']["categoria_noticia"],"contenido"?: string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_noticia"],"id"?: string,"imagen_ruta"?: string | null,"publicada_en"?: string | null,"resumen"?: string | null,"slug"?: string,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "noticias_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notificaciones": {
                  Row: {
                    "asunto": string | null,"canal": Database["public"]['Enums']["canal_notificacion"],"contenido": string,"creado_en": string,"destinatario": string,"enviada_en": string | null,"error": string | null,"estado": Database["public"]['Enums']["estado_notificacion"],"id": string,"perfil_id": string | null,"programada_para": string,"reserva_id": string | null,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "asunto"?: string | null,"canal"?: Database["public"]['Enums']["canal_notificacion"],"contenido": string,"creado_en"?: string,"destinatario": string,"enviada_en"?: string | null,"error"?: string | null,"estado"?: Database["public"]['Enums']["estado_notificacion"],"id"?: string,"perfil_id"?: string | null,"programada_para"?: string,"reserva_id"?: string | null,"tipo": string
                  }
                  Update: {
                    "asunto"?: string | null,"canal"?: Database["public"]['Enums']["canal_notificacion"],"contenido"?: string,"creado_en"?: string,"destinatario"?: string,"enviada_en"?: string | null,"error"?: string | null,"estado"?: Database["public"]['Enums']["estado_notificacion"],"id"?: string,"perfil_id"?: string | null,"programada_para"?: string,"reserva_id"?: string | null,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notificaciones_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notificaciones_reserva_id_fkey"
      columns: ["reserva_id"]
isOneToOne: false
      referencedRelation: "reservas"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "acepta_comunicaciones": boolean,"activo": boolean,"actualizado_en": string,"apellidos": string,"creado_en": string,"email": string,"id": string,"nombre": string,"notas_internas": string | null,"rol": Database["public"]['Enums']["rol_usuario"],"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acepta_comunicaciones"?: boolean,"activo"?: boolean,"actualizado_en"?: string,"apellidos"?: string,"creado_en"?: string,"email": string,"id": string,"nombre"?: string,"notas_internas"?: string | null,"rol"?: Database["public"]['Enums']["rol_usuario"],"telefono"?: string | null
                  }
                  Update: {
                    "acepta_comunicaciones"?: boolean,"activo"?: boolean,"actualizado_en"?: string,"apellidos"?: string,"creado_en"?: string,"email"?: string,"id"?: string,"nombre"?: string,"notas_internas"?: string | null,"rol"?: Database["public"]['Enums']["rol_usuario"],"telefono"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"pistas": {
                  Row: {
                    "actualizado_en": string,"caracteristicas": (string)[],"creado_en": string,"cubierta": boolean | null,"descripcion": string | null,"estado": Database["public"]['Enums']["estado_pista"],"id": string,"motivo_estado": string | null,"nombre": string,"numero": number | null,"orden": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"caracteristicas"?: (string)[],"creado_en"?: string,"cubierta"?: boolean | null,"descripcion"?: string | null,"estado"?: Database["public"]['Enums']["estado_pista"],"id"?: string,"motivo_estado"?: string | null,"nombre": string,"numero"?: number | null,"orden"?: number,"slug": string
                  }
                  Update: {
                    "actualizado_en"?: string,"caracteristicas"?: (string)[],"creado_en"?: string,"cubierta"?: boolean | null,"descripcion"?: string | null,"estado"?: Database["public"]['Enums']["estado_pista"],"id"?: string,"motivo_estado"?: string | null,"nombre"?: string,"numero"?: number | null,"orden"?: number,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pistas_fotos": {
                  Row: {
                    "creado_en": string,"id": string,"orden": number,"pista_id": string,"ruta": string,"texto_alternativo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: string,"orden"?: number,"pista_id": string,"ruta": string,"texto_alternativo"?: string
                  }
                  Update: {
                    "creado_en"?: string,"id"?: string,"orden"?: number,"pista_id"?: string,"ruta"?: string,"texto_alternativo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pistas_fotos_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    }
                  ]
                },"promociones": {
                  Row: {
                    "activa": boolean,"actualizado_en": string,"codigo": string,"creado_en": string,"descripcion": string | null,"id": string,"tipo": Database["public"]['Enums']["tipo_descuento"],"usos_maximos": number | null,"usos_por_cliente": number | null,"valor": number,"vigente_desde": string | null,"vigente_hasta": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activa"?: boolean,"actualizado_en"?: string,"codigo": string,"creado_en"?: string,"descripcion"?: string | null,"id"?: string,"tipo": Database["public"]['Enums']["tipo_descuento"],"usos_maximos"?: number | null,"usos_por_cliente"?: number | null,"valor": number,"vigente_desde"?: string | null,"vigente_hasta"?: string | null
                  }
                  Update: {
                    "activa"?: boolean,"actualizado_en"?: string,"codigo"?: string,"creado_en"?: string,"descripcion"?: string | null,"id"?: string,"tipo"?: Database["public"]['Enums']["tipo_descuento"],"usos_maximos"?: number | null,"usos_por_cliente"?: number | null,"valor"?: number,"vigente_desde"?: string | null,"vigente_hasta"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"reglas_precios": {
                  Row: {
                    "activa": boolean,"actualizado_en": string,"creado_en": string,"descripcion": string | null,"dias_semana": (number)[],"duracion_minutos": number | null,"hora_desde": string,"hora_hasta": string,"id": string,"nombre": string,"pista_id": string | null,"precio_centimos": number,"prioridad": number,"vigente_desde": string | null,"vigente_hasta": string | null,"visible_publico": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "activa"?: boolean,"actualizado_en"?: string,"creado_en"?: string,"descripcion"?: string | null,"dias_semana"?: (number)[],"duracion_minutos"?: number | null,"hora_desde"?: string,"hora_hasta"?: string,"id"?: string,"nombre": string,"pista_id"?: string | null,"precio_centimos": number,"prioridad"?: number,"vigente_desde"?: string | null,"vigente_hasta"?: string | null,"visible_publico"?: boolean
                  }
                  Update: {
                    "activa"?: boolean,"actualizado_en"?: string,"creado_en"?: string,"descripcion"?: string | null,"dias_semana"?: (number)[],"duracion_minutos"?: number | null,"hora_desde"?: string,"hora_hasta"?: string,"id"?: string,"nombre"?: string,"pista_id"?: string | null,"precio_centimos"?: number,"prioridad"?: number,"vigente_desde"?: string | null,"vigente_hasta"?: string | null,"visible_publico"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "reglas_precios_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    }
                  ]
                },"reservas": {
                  Row: {
                    "actualizado_en": string,"cancelada_en": string | null,"cancelada_por": string | null,"codigo": string,"creado_en": string,"creado_por": string | null,"estado": Database["public"]['Enums']["estado_reserva"],"expira_en": string | null,"fin": string,"id": string,"inicio": string,"motivo_cancelacion": string | null,"nombre_contacto": string | null,"notas": string | null,"origen": Database["public"]['Enums']["origen_reserva"],"pagado": boolean,"perfil_id": string | null,"pista_id": string,"precio_base_centimos": number,"precio_centimos": number,"promocion_id": string | null,"regla_precio_id": string | null,"telefono_contacto": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cancelada_en"?: string | null,"cancelada_por"?: string | null,"codigo": string,"creado_en"?: string,"creado_por"?: string | null,"estado"?: Database["public"]['Enums']["estado_reserva"],"expira_en"?: string | null,"fin": string,"id"?: string,"inicio": string,"motivo_cancelacion"?: string | null,"nombre_contacto"?: string | null,"notas"?: string | null,"origen"?: Database["public"]['Enums']["origen_reserva"],"pagado"?: boolean,"perfil_id"?: string | null,"pista_id": string,"precio_base_centimos": number,"precio_centimos": number,"promocion_id"?: string | null,"regla_precio_id"?: string | null,"telefono_contacto"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"cancelada_en"?: string | null,"cancelada_por"?: string | null,"codigo"?: string,"creado_en"?: string,"creado_por"?: string | null,"estado"?: Database["public"]['Enums']["estado_reserva"],"expira_en"?: string | null,"fin"?: string,"id"?: string,"inicio"?: string,"motivo_cancelacion"?: string | null,"nombre_contacto"?: string | null,"notas"?: string | null,"origen"?: Database["public"]['Enums']["origen_reserva"],"pagado"?: boolean,"perfil_id"?: string | null,"pista_id"?: string,"precio_base_centimos"?: number,"precio_centimos"?: number,"promocion_id"?: string | null,"regla_precio_id"?: string | null,"telefono_contacto"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reservas_cancelada_por_fkey"
      columns: ["cancelada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_pista_id_fkey"
      columns: ["pista_id"]
isOneToOne: false
      referencedRelation: "pistas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_promocion_id_fkey"
      columns: ["promocion_id"]
isOneToOne: false
      referencedRelation: "promociones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_regla_precio_id_fkey"
      columns: ["regla_precio_id"]
isOneToOne: false
      referencedRelation: "reglas_precios"
      referencedColumns: ["id"]
    }
                  ]
                },"reservas_historial": {
                  Row: {
                    "actor_id": string | null,"creado_en": string,"detalle": NonNullable<Json>,"estado_anterior": Database["public"]['Enums']["estado_reserva"] | null,"estado_nuevo": Database["public"]['Enums']["estado_reserva"],"id": number,"reserva_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"estado_anterior"?: Database["public"]['Enums']["estado_reserva"] | null,"estado_nuevo": Database["public"]['Enums']["estado_reserva"],"id"?: never,"reserva_id": string
                  }
                  Update: {
                    "actor_id"?: string | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"estado_anterior"?: Database["public"]['Enums']["estado_reserva"] | null,"estado_nuevo"?: Database["public"]['Enums']["estado_reserva"],"id"?: never,"reserva_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reservas_historial_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_historial_reserva_id_fkey"
      columns: ["reserva_id"]
isOneToOne: false
      referencedRelation: "reservas"
      referencedColumns: ["id"]
    }
                  ]
                },"reservas_jugadores": {
                  Row: {
                    "creado_en": string,"id": string,"nombre": string,"orden": number,"perfil_id": string | null,"reserva_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: string,"nombre": string,"orden"?: number,"perfil_id"?: string | null,"reserva_id": string
                  }
                  Update: {
                    "creado_en"?: string,"id"?: string,"nombre"?: string,"orden"?: number,"perfil_id"?: string | null,"reserva_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reservas_jugadores_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reservas_jugadores_reserva_id_fkey"
      columns: ["reserva_id"]
isOneToOne: false
      referencedRelation: "reservas"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "calcular_precio":
{ Args: { "p_duracion": number,"p_inicio": string,"p_pista": string }; Returns: {
              "precio_centimos": number,"regla_id": string,"regla_nombre": string
            }[]
                           },
"cambiar_estado_reserva":
{ Args: { "p_estado": Database["public"]['Enums']["estado_reserva"],"p_motivo"?: string,"p_reserva": string }; Returns: {
              "actualizado_en": string,
"cancelada_en": string | null,
"cancelada_por": string | null,
"codigo": string,
"creado_en": string,
"creado_por": string | null,
"estado": Database["public"]['Enums']["estado_reserva"],
"expira_en": string | null,
"fin": string,
"id": string,
"inicio": string,
"motivo_cancelacion": string | null,
"nombre_contacto": string | null,
"notas": string | null,
"origen": Database["public"]['Enums']["origen_reserva"],
"pagado": boolean,
"perfil_id": string | null,
"pista_id": string,
"precio_base_centimos": number,
"precio_centimos": number,
"promocion_id": string | null,
"regla_precio_id": string | null,
"telefono_contacto": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "reservas"
        isOneToOne: true
        isSetofReturn: false
      } },
"cancelar_reserva":
{ Args: { "p_motivo"?: string,"p_reserva": string }; Returns: {
              "actualizado_en": string,
"cancelada_en": string | null,
"cancelada_por": string | null,
"codigo": string,
"creado_en": string,
"creado_por": string | null,
"estado": Database["public"]['Enums']["estado_reserva"],
"expira_en": string | null,
"fin": string,
"id": string,
"inicio": string,
"motivo_cancelacion": string | null,
"nombre_contacto": string | null,
"notas": string | null,
"origen": Database["public"]['Enums']["origen_reserva"],
"pagado": boolean,
"perfil_id": string | null,
"pista_id": string,
"precio_base_centimos": number,
"precio_centimos": number,
"promocion_id": string | null,
"regla_precio_id": string | null,
"telefono_contacto": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "reservas"
        isOneToOne: true
        isSetofReturn: false
      } },
"crear_reserva":
{ Args: { "p_codigo_promocion"?: string,"p_duracion": number,"p_inicio": string,"p_jugadores"?: (string)[],"p_pista": string }; Returns: {
              "actualizado_en": string,
"cancelada_en": string | null,
"cancelada_por": string | null,
"codigo": string,
"creado_en": string,
"creado_por": string | null,
"estado": Database["public"]['Enums']["estado_reserva"],
"expira_en": string | null,
"fin": string,
"id": string,
"inicio": string,
"motivo_cancelacion": string | null,
"nombre_contacto": string | null,
"notas": string | null,
"origen": Database["public"]['Enums']["origen_reserva"],
"pagado": boolean,
"perfil_id": string | null,
"pista_id": string,
"precio_base_centimos": number,
"precio_centimos": number,
"promocion_id": string | null,
"regla_precio_id": string | null,
"telefono_contacto": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "reservas"
        isOneToOne: true
        isSetofReturn: false
      } },
"crear_reserva_admin":
{ Args: { "p_duracion": number,"p_inicio": string,"p_jugadores"?: (string)[],"p_nombre_contacto"?: string,"p_notas"?: string,"p_perfil"?: string,"p_pista": string,"p_precio_manual"?: number,"p_telefono_contacto"?: string }; Returns: {
              "actualizado_en": string,
"cancelada_en": string | null,
"cancelada_por": string | null,
"codigo": string,
"creado_en": string,
"creado_por": string | null,
"estado": Database["public"]['Enums']["estado_reserva"],
"expira_en": string | null,
"fin": string,
"id": string,
"inicio": string,
"motivo_cancelacion": string | null,
"nombre_contacto": string | null,
"notas": string | null,
"origen": Database["public"]['Enums']["origen_reserva"],
"pagado": boolean,
"perfil_id": string | null,
"pista_id": string,
"precio_base_centimos": number,
"precio_centimos": number,
"promocion_id": string | null,
"regla_precio_id": string | null,
"telefono_contacto": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "reservas"
        isOneToOne: true
        isSetofReturn: false
      } },
"disponibilidad":
{ Args: { "p_fecha": string }; Returns: Json
                           },
"es_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"es_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"intervalos_apertura":
{ Args: { "p_fecha": string,"p_pista": string }; Returns: {
              "fin": string,"inicio": string
            }[]
                           }
          }
          Enums: {
            "canal_notificacion": "email"|"whatsapp"|"sms","categoria_noticia": "noticia"|"torneo"|"evento"|"promocion"|"anuncio"|"horario","estado_noticia": "borrador"|"publicada"|"archivada","estado_notificacion": "pendiente"|"enviada"|"fallida"|"sin_configurar","estado_pista": "activa"|"inactiva"|"mantenimiento","estado_reserva": "pendiente"|"confirmada"|"cancelada"|"completada"|"no_presentada","origen_reserva": "web"|"administracion","rol_usuario": "cliente"|"empleado"|"administrador","tipo_bloqueo": "mantenimiento"|"evento"|"torneo"|"clase"|"otro","tipo_descuento": "porcentaje"|"importe_fijo"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "canal_notificacion": ["email", "whatsapp", "sms"],"categoria_noticia": ["noticia", "torneo", "evento", "promocion", "anuncio", "horario"],"estado_noticia": ["borrador", "publicada", "archivada"],"estado_notificacion": ["pendiente", "enviada", "fallida", "sin_configurar"],"estado_pista": ["activa", "inactiva", "mantenimiento"],"estado_reserva": ["pendiente", "confirmada", "cancelada", "completada", "no_presentada"],"origen_reserva": ["web", "administracion"],"rol_usuario": ["cliente", "empleado", "administrador"],"tipo_bloqueo": ["mantenimiento", "evento", "torneo", "clase", "otro"],"tipo_descuento": ["porcentaje", "importe_fijo"]
          }
        }
} as const
