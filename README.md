# Bedrock agent + Lambda (Node.js)

Ejemplo completo para crear un agente de Amazon Bedrock con un action group respaldado por AWS Lambda e invocarlo desde Node.js. Incluye:

- Lambda de ejemplo con dos funciones: `addTodo` y `listTodos`.
- Esquema OpenAPI para definir el action group.
- Script Node.js para invocar el agente vía `InvokeAgent` y leer el stream.

## Requisitos

- Cuenta AWS con permisos para Amazon Bedrock, Agents y AWS Lambda.
- Región con Agents for Bedrock disponible (por ejemplo us-east-1 o eu-central-1).
- Node.js 18+ (recomendado 20.x) y npm.
- Credenciales AWS configuradas (perfil por defecto o variables de entorno).

## Instalación

Cloná el repo y entrá a la carpeta:

```bash
git clone https://github.com/frenchita/bedrock-agent-lambda-nodejs.git
cd bedrock-agent-lambda-nodejs
```

Instalá dependencias del cliente Node.js:

```bash
npm i
```

## Empaquetar y crear la Lambda

El código de la función está en `lambda/index.mjs` y no tiene dependencias. Creá el ZIP para subirlo:

Linux/macOS:

```bash
mkdir -p dist
cd lambda
zip -r ../dist/lambda.zip index.mjs
cd ..
```

Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path dist | Out-Null
Compress-Archive -Path lambda/index.mjs -DestinationPath dist/lambda.zip -Force
```

Luego, en la consola AWS creá una función Lambda (runtime Node.js 20.x) y subí `dist/lambda.zip` como código fuente. Anotá el ARN.

## Definir el action group (OpenAPI)

El archivo `openapi.yaml` define las acciones del agente. En la consola de Amazon Bedrock:

1. Creá un agente (nombre, modelo base, system prompt breve) y guardá el borrador.
2. En **Action groups**, creá uno llamado `Todos` y subí `openapi.yaml`.
3. Elegí **Execution mode: Lambda function** y vinculá el ARN de tu Lambda.
4. Publicá un alias (por ejemplo `prod`) y anotá el **Agent ID** y el **Agent alias ID**.

## Configuración del cliente

Creá un archivo `.env` en la raíz a partir de `.env.example` y completá:

- `AWS_REGION`: región donde creaste el agente (ej.: `us-east-1`).
- `AGENT_ID`: ID del agente (UUID visible en la consola del agente).
- `AGENT_ALIAS_ID`: ID del alias publicado.

Ejemplo:

```bash
cp .env.example .env
# editá .env y completá los valores
```

## Ejecutar el cliente y probar

Ejecutá el script de ejemplo que invoca el agente y lee el stream de respuesta:

```bash
npm run invoke
```

Salida esperada aproximada:

```
Agrego el todo "Comprar cafe" con prioridad 4. Actualmente tenes 1 item. Lista actual: 
- Comprar cafe (prioridad 4)
---
Respuesta completa capturada: Agrego el todo "Comprar cafe" con prioridad 4. Actualmente tenes 1 item. Lista actual: - Comprar cafe (prioridad 4)
```

## Estructura del proyecto

```
.
├─ .env.example           # Variables necesarias para el cliente
├─ .gitignore             # Ignorar node_modules, dist, .env
├─ openapi.yaml           # Definición del action group (OpenAPI)
├─ package.json           # Dependencias y scripts del cliente
├─ lambda/
│  └─ index.mjs           # Código de la Lambda (Node.js 20.x)
├─ scripts/
│  ├─ invoke-agent.mjs    # Cliente Node.js para invocar el agente
│  ├─ zip-lambda.ps1      # Helper para crear el ZIP en Windows
│  └─ zip-lambda.sh       # Helper para crear el ZIP en Linux/macOS
└─ dist/                  # Se crea al empaquetar la Lambda (no se trackea)
```

## Solución de problemas

- `AccessDeniedException: User is not authorized to perform: bedrock:InvokeAgent`
  - Falta permiso en tu identidad local. Agregá `bedrock:InvokeAgent` para el agente o un wildcard acotado por condiciones y confirmá la región.

- `Action group function not found: addTodo`
  - El `operationId` del OpenAPI debe coincidir exactamente con el nombre de la función. Re-subí `openapi.yaml` y publicá el alias.

- `Lambda invocation failed: timeout`
  - Aumentá el timeout de la Lambda o evitá VPC sin egress si llamás APIs externas.

- `Invalid response shape from action group`
  - La Lambda debe retornar `messageVersion: 1.0` y `response.actionGroup/function/functionResponse/responseBody['application/json'].body`.

- No ves el action group en el trace del agente
  - Revisá que el agente y el alias estén publicados y que la política del agente permita usar el action group.

## Limpieza

- Eliminá el alias del agente y luego el agente desde Amazon Bedrock.
- Borrá la función Lambda si no la usás.

## Notas

- La Lambda mantiene un array en memoria de instancia para simplificar la demo. No garantiza persistencia entre invocaciones o reinicios. Para algo real usá DynamoDB o similar.
- Si vas a producir, administrá cambios con aliases, CI/CD y tests del esquema OpenAPI.

## Licencia

Dominio público ([The Unlicense](https://unlicense.org)). Podés usar, copiar, modificar, distribuir y vender este código, para lo que quieras, sin pedir permiso y sin nombrar al autor. Ver [LICENSE](LICENSE).

---

📖 Tutorial completo: https://danielsegovia.com/tutoriales/crear-agente-amazon-bedrock-lambda/
