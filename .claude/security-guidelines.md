# Lineamientos de Seguridad — Smart Task Assistant SaaS

**Basado en OWASP Top 10 (2021)**  
**Stack:** NestJS + TypeScript · PostgreSQL · JWT + Refresh Tokens · React + Vite · Google OAuth 2.0 · AWS  
**Arquitectura:** Modular Monolith · Clean Architecture · Bounded Contexts

---

## A01 — Broken Access Control

### Riesgos específicos del proyecto
- IDOR en endpoints de tareas: un usuario accede a tareas de otro pasando un UUID diferente.
- Bypass de bounded context: un módulo llama directamente al repositorio de otro contexto.
- Elevación de privilegios via JWT manipulado.

### Reglas de implementación

**1. Siempre verificar ownership en repositorios**
```typescript
// MAL — busca por ID sin verificar dueño
taskRepository.findOne({ where: { id: taskId } });

// BIEN — fuerza que el task pertenezca al usuario autenticado
taskRepository.findOne({ where: { id: taskId, userId: currentUser.id } });
```

**2. Guards de autorización en todos los endpoints protegidos**
```typescript
@UseGuards(JwtAuthGuard, TaskOwnerGuard)
@Get(':id')
findOne(@Param('id') id: string) { ... }
```

**3. Nunca exponer IDs secuenciales** — usar UUID v4 en todas las entidades.

**4. Bounded context: no acceso cross-context directo**
```typescript
// MAL — Planning Engine llama directo al repositorio de Calendar
import { CalendarRepository } from '../calendar/calendar.repository';

// BIEN — Planning Engine usa un puerto (interface) y el adaptador resuelve
import { ICalendarPort } from '../ports/calendar.port';
```

**5. Row-level security adicional en PostgreSQL para datos multi-tenant** (post-MVP):
```sql
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY user_isolation ON tasks USING (user_id = current_setting('app.current_user_id')::uuid);
```

### Checklist
- [ ] Todo endpoint que retorne o modifique datos de usuario incluye `userId` en la query WHERE.
- [ ] Los Guards se aplican en el controlador, nunca sólo en el servicio.
- [ ] Los tests de integración incluyen casos de acceso cruzado (user A intenta acceder a recurso de user B → 403).

---

## A02 — Cryptographic Failures

### Riesgos específicos del proyecto
- JWT secret débil o hardcodeado.
- Google OAuth tokens almacenados en texto plano en DB.
- Refresh tokens en DB sin hashear.
- PII del usuario sin cifrar en reposo.

### Reglas de implementación

**1. JWT secrets: mínimo 256 bits de entropía, cargados desde env**
```typescript
// nestjs jwt.module.ts
JwtModule.registerAsync({
  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'), // falla si no existe
    signOptions: { expiresIn: '15m' },
  }),
});
```

**2. Refresh tokens: almacenar solo el hash en DB**
```typescript
import * as argon2 from 'argon2';

const tokenHash = await argon2.hash(rawRefreshToken);
await refreshTokenRepository.save({ userId, tokenHash, expiresAt });
```

**3. Google OAuth tokens: cifrado simétrico AES-256-GCM antes de persistir**
```typescript
import { createCipheriv, randomBytes } from 'crypto';

function encryptToken(plaintext: string, key: Buffer): { iv: string; tag: string; data: string } {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return {
    iv: iv.toString('hex'),
    tag: cipher.getAuthTag().toString('hex'),
    data: encrypted.toString('hex'),
  };
}
```

**4. Passwords: bcrypt con cost ≥ 12 (o argon2id)**
```typescript
const BCRYPT_ROUNDS = 12;
const hash = await bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
```

**5. HTTPS obligatorio** — en AWS: ALB con certificado ACM, redirección 80→443, HSTS en headers.

**6. No exponer datos sensibles en payload del JWT**
```typescript
// MAL
{ sub: userId, email, passwordHash, googleToken }

// BIEN
{ sub: userId, sessionId }  // solo lo mínimo para identificar la sesión
```

**7. Encryption key rotation** — la clave de cifrado de Google tokens se almacena en AWS Secrets Manager, no en .env de producción.

### Checklist
- [ ] `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` generados con `openssl rand -hex 32`.
- [ ] Los Google OAuth tokens en DB tienen columnas `access_token_enc`, `refresh_token_enc`, `token_iv`, `token_tag`.
- [ ] La tabla `refresh_tokens` tiene columna `token_hash` (argon2), no `token`.
- [ ] AWS RDS encryption at rest activada.
- [ ] Ningún secret aparece en el historial de git (`git log --all -S "secret_value"`).

---

## A03 — Injection

### Riesgos específicos del proyecto
- SQL injection en queries de Planning Engine con filtros dinámicos.
- XSS almacenado en campos de texto de tareas (título, descripción).
- Prototype pollution en DTOs.

### Reglas de implementación

**1. TypeORM: siempre parameterized queries, nunca string concatenation**
```typescript
// MAL
taskRepository.query(`SELECT * FROM tasks WHERE title = '${userInput}'`);

// BIEN — Query Builder con parámetros
taskRepository
  .createQueryBuilder('task')
  .where('task.title = :title', { title: userInput })
  .getMany();

// BIEN — Repository find con objeto
taskRepository.find({ where: { title: userInput } });
```

**2. NestJS DTOs con validación estricta en ValidationPipe global**
```typescript
// main.ts
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,           // elimina propiedades no declaradas en el DTO
  forbidNonWhitelisted: true, // lanza error si llegan props extra
  transform: true,
  transformOptions: { enableImplicitConversion: false },
}));
```

**3. DTOs con tipos estrictos**
```typescript
export class CreateTaskDto {
  @IsString()
  @MaxLength(200)
  @Matches(/^[^<>{}]*$/, { message: 'title contains invalid characters' })
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsDateString()
  dueDate: string;
}
```

**4. React: nunca usar `dangerouslySetInnerHTML` con contenido del usuario**
```tsx
// MAL
<div dangerouslySetInnerHTML={{ __html: task.description }} />

// BIEN — React escapa automáticamente
<div>{task.description}</div>

// Si necesitas renderizar Markdown — usar librería con sanitización (DOMPurify + marked)
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked(task.description)) }} />
```

**5. No ejecutar código dinámico**
```typescript
// Prohibido en toda la codebase
eval(userInput);
new Function(userInput)();
```

### Checklist
- [ ] `ValidationPipe` global configurado con `whitelist: true`.
- [ ] Todos los campos de texto en DTOs tienen `@MaxLength` y `@IsString`.
- [ ] No existe ningún `query()` raw con interpolación de string.
- [ ] CSP header incluye `script-src 'self'` (ver A05).

---

## A04 — Insecure Design

### Riesgos específicos del proyecto
- Planning Engine expuesto directamente a través de endpoints sin validaciones de negocio.
- Falta de rate limiting en endpoints de auth permite brute force.
- Google OAuth redirect_uri manipulable.

### Reglas de implementación

**1. Rate limiting en endpoints críticos**
```typescript
// Instalar: pnpm add @nestjs/throttler
ThrottlerModule.forRoot([
  { name: 'auth', ttl: 60_000, limit: 5 },   // 5 intentos/min en /auth/*
  { name: 'api',  ttl: 60_000, limit: 100 },  // 100 req/min en el resto
]),

// En AuthController:
@UseGuards(ThrottlerGuard)
@Throttle({ auth: { limit: 5, ttl: 60_000 } })
@Post('login')
login() { ... }
```

**2. Account lockout tras intentos fallidos**
```typescript
// En AuthService
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
  const lockoutExpiry = addMinutes(user.lastFailedLogin, LOCKOUT_MINUTES);
  if (isBefore(new Date(), lockoutExpiry)) {
    throw new TooManyRequestsException('Account temporarily locked');
  }
}
```

**3. OAuth redirect_uri: validación estricta contra whitelist**
```typescript
const ALLOWED_REDIRECT_URIS = new Set([
  'https://app.smarttask.com/auth/google/callback',
  'http://localhost:5173/auth/google/callback', // solo en dev
]);

if (!ALLOWED_REDIRECT_URIS.has(redirectUri)) {
  throw new BadRequestException('Invalid redirect_uri');
}
```

**4. Planning Engine: nunca llama directamente a infraestructura**
```
domain/planning/
  ├── engine/           ← pura lógica de negocio, sin imports de infra
  ├── ports/            ← interfaces ITaskPort, ICalendarPort
  └── application/      ← orchestration, llama a ports
infrastructure/
  └── adapters/         ← implementaciones concretas de los ports
```

**5. Validaciones de negocio siempre en el servidor**
```typescript
// MAL — validar solo en el frontend
// BIEN — reglas de negocio en el dominio, sin importar si viene del frontend o de un job
if (task.dueDate < new Date()) {
  throw new DomainException('Task due date cannot be in the past');
}
```

### Checklist
- [ ] `ThrottlerModule` configurado diferenciado por endpoint sensible.
- [ ] El modelo `User` tiene campos `failedLoginAttempts` y `lockedUntil`.
- [ ] El redirect_uri de Google OAuth se valida contra lista blanca en el backend.
- [ ] Existe un diagrama de flujo de datos para los bounded contexts principales (en docs/).

---

## A05 — Security Misconfiguration

### Riesgos específicos del proyecto
- Stack traces expuestos en respuestas de error en producción.
- CORS abierto a cualquier origen.
- Headers HTTP por defecto de Express exponiendo información.
- Variables de entorno de producción en código o repos.

### Reglas de implementación

**1. Helmet.js — headers de seguridad**
```typescript
// main.ts
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://accounts.google.com'],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
}));
```

**2. CORS restrictivo**
```typescript
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? [],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
  maxAge: 86400,
});
```

**3. Errores de producción sin stack trace**
```typescript
// filters/global-exception.filter.ts
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const isProd = process.env.NODE_ENV === 'production';
    const response = host.switchToHttp().getResponse();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    response.status(status).json({
      statusCode: status,
      message: isProd && status === 500 ? 'Internal server error' : getErrorMessage(exception),
      // stack NUNCA en producción
    });
  }
}
```

**4. Variables de entorno: .env nunca en git**
```gitignore
# .gitignore
.env
.env.local
.env.production
*.pem
*.key
```

```dotenv
# .env.example — solo placeholders, sin valores reales
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_ACCESS_SECRET=replace_with_32_byte_hex
JWT_REFRESH_SECRET=replace_with_32_byte_hex
GOOGLE_CLIENT_ID=replace_with_google_client_id
GOOGLE_CLIENT_SECRET=replace_with_google_client_secret
TOKEN_ENCRYPTION_KEY=replace_with_32_byte_hex
```

**5. AWS Security Groups — principio de mínimo privilegio**
```
ALB:        443 desde 0.0.0.0/0
NestJS EC2: 3000 solo desde ALB SG
RDS:        5432 solo desde NestJS SG
Redis:      6379 solo desde NestJS SG
```

**6. Desactivar X-Powered-By y eliminar headers informativos**
```typescript
app.disable('x-powered-by'); // ya lo hace Helmet, confirmar
```

### Checklist
- [ ] `GlobalExceptionFilter` registrado globalmente, sin stack en prod.
- [ ] CORS configurado con `ALLOWED_ORIGINS` desde env, no hardcodeado.
- [ ] `.env` está en `.gitignore` y no aparece en `git log --all -- .env`.
- [ ] AWS SGs configurados para no exponer puertos internos a internet.
- [ ] Headers verificados con `curl -I https://app.domain.com` en staging.

---

## A06 — Vulnerable and Outdated Components

### Riesgos específicos del proyecto
- Dependencias de NestJS/React con CVEs conocidos.
- pnpm lockfile desactualizado.
- Imágenes Docker con OS desactualizados.

### Reglas de implementación

**1. Auditoría en cada PR (CI/CD)**
```yaml
# .github/workflows/security.yml
- name: Audit dependencies
  run: pnpm audit --audit-level=high
  # Falla el build si hay vulnerabilidades HIGH o CRITICAL
```

**2. Dependabot o Renovate configurado**
```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly }
    open-pull-requests-limit: 5
    ignore:
      - dependency-name: "*"
        update-types: ["version-update:semver-major"]
```

**3. Lockfile siempre commiteado**
```
# pnpm-lock.yaml debe estar en git — nunca en .gitignore
```

**4. Docker: imágenes base con versión fija y non-root user**
```dockerfile
FROM node:20.14-alpine3.19   # versión exacta, no :latest
RUN addgroup -S app && adduser -S app -G app
USER app
```

**5. Revisión periódica de dependencias transitivas**
```bash
# Verificar qué hay instalado realmente
pnpm list --depth=0
pnpm audit --json | jq '.vulnerabilities | keys'
```

### Checklist
- [ ] `pnpm audit` en el pipeline de CI, falla en HIGH+.
- [ ] `pnpm-lock.yaml` está versionado.
- [ ] Dependabot/Renovate configurado en el repo.
- [ ] Imagen Docker sin `latest` tag.

---

## A07 — Identification and Authentication Failures

### Riesgos específicos del proyecto
- JWT access token con expiración larga.
- Refresh token reutilizable tras compromiso.
- Logout sin invalidación del refresh token.
- Access token en localStorage (vulnerable a XSS).

### Reglas de implementación

**1. Tiempos de expiración**
```typescript
// access token: vida corta
{ expiresIn: '15m' }

// refresh token: vida larga pero rotativo
{ expiresIn: '7d' }
```

**2. Refresh token: rotación + detección de reutilización**
```typescript
async refreshTokens(userId: string, rawRefreshToken: string) {
  const stored = await this.findValidRefreshToken(userId);
  
  const isValid = await argon2.verify(stored.tokenHash, rawRefreshToken);
  if (!isValid) {
    // Posible token theft: invalidar TODOS los refresh tokens del usuario
    await this.revokeAllUserTokens(userId);
    throw new UnauthorizedException('Token reuse detected — all sessions revoked');
  }

  // Rotar: eliminar el token usado, emitir uno nuevo
  await this.refreshTokenRepository.delete(stored.id);
  return this.issueTokenPair(userId);
}
```

**3. Refresh token en cookie HttpOnly, NO en body para el frontend**
```typescript
// En el endpoint de login/refresh:
response.cookie('refresh_token', rawRefreshToken, {
  httpOnly: true,
  secure: true,          // solo HTTPS
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en ms
  path: '/auth',         // scope reducido
});
```

**4. Access token: solo en memoria del cliente (ya decidido)**
```typescript
// React: nunca localStorage o sessionStorage para el access token
// Almacenar en una variable de estado del contexto de autenticación
const [accessToken, setAccessToken] = useState<string | null>(null);

// Renovar automáticamente antes de expirar (silent refresh)
useEffect(() => {
  const interval = setInterval(silentRefresh, 14 * 60 * 1000); // cada 14 min
  return () => clearInterval(interval);
}, []);
```

**5. Logout invalida el refresh token en DB**
```typescript
async logout(userId: string, refreshTokenId: string) {
  await this.refreshTokenRepository.delete({ id: refreshTokenId, userId });
}
```

**6. Contraseña: política mínima**
```typescript
@Matches(
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  { message: 'Password must be at least 8 chars with uppercase, lowercase, number, and symbol' }
)
password: string;
```

### Checklist
- [ ] Access token expira en ≤ 15 minutos.
- [ ] Refresh token se almacena hasheado en DB (argon2id).
- [ ] Refresh token cookie configurado con `httpOnly: true, secure: true, sameSite: strict`.
- [ ] El endpoint `/auth/logout` elimina el refresh token de DB.
- [ ] Reutilización de refresh token revoca todas las sesiones del usuario.
- [ ] No existe `localStorage.setItem('token', ...)` en el frontend.

---

## A08 — Software and Data Integrity Failures

### Riesgos específicos del proyecto
- Google OAuth tokens no verificados en el backend.
- CI/CD pipeline con secrets inyectables.
- Deserialización de datos externos sin validación.

### Reglas de implementación

**1. Verificar tokens de Google en el backend, nunca confiar en el frontend**
```typescript
// En GoogleOAuthStrategy (Passport)
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async verifyIdToken(idToken: string) {
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  return ticket.getPayload(); // payload verificado criptográficamente
}
```

**2. Validar y tipar estrictamente todos los datos externos**
```typescript
// Respuesta de Google Calendar API — validar forma antes de usar
import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

const calendarEvent = plainToInstance(GoogleCalendarEventDto, rawApiResponse);
await validateOrReject(calendarEvent);
```

**3. Integridad del pipeline CI/CD**
```yaml
# .github/workflows: usar versiones fijas de actions, no @latest
- uses: actions/checkout@v4.1.1      # hash fijo
- uses: actions/setup-node@v4.0.2

# Secrets solo en GitHub Secrets/Environment secrets, nunca en código
env:
  JWT_SECRET: ${{ secrets.JWT_ACCESS_SECRET }}
```

**4. Protected branches + required reviews**
```
main: 
  - Require PR reviews: 1
  - Require status checks: ci/test, ci/security
  - Restrict push: no direct push
```

**5. Subresource Integrity para assets externos (si aplica)**
```html
<!-- Si se usa algún CDN externo -->
<script src="https://cdn.example.com/lib.js"
        integrity="sha384-abc123..."
        crossorigin="anonymous"></script>
```

### Checklist
- [ ] El backend verifica el ID token de Google con la librería oficial `google-auth-library`.
- [ ] CI/CD actions usan versiones fijas (SHA o tag exacto).
- [ ] Secrets solo en GitHub Secrets, nunca en archivos de workflow.
- [ ] `main` es rama protegida con requerimiento de PR y checks de CI.

---

## A09 — Security Logging and Monitoring Failures

### Riesgos específicos del proyecto
- Eventos de auth no loggeados (no se detecta brute force).
- Accesos a datos sensibles sin auditoría.
- Tokens o passwords apareciendo en logs.

### Reglas de implementación

**1. Eventos obligatorios a loggear (bounded context: Audit and Support)**

| Evento | Nivel | Datos |
|--------|-------|-------|
| Login exitoso | INFO | userId, IP, userAgent |
| Login fallido | WARN | email (no password), IP, intentos |
| Logout | INFO | userId, sessionId |
| Token refresh | INFO | userId, sessionId |
| Token reuse detected | CRITICAL | userId, IP |
| Google OAuth conectado/desconectado | INFO | userId |
| Tarea creada/modificada/eliminada | INFO | userId, taskId |
| Cambio de contraseña | INFO | userId, IP |
| Account locked | WARN | userId, IP |

**2. Logger estructurado (JSON) para CloudWatch**
```typescript
// Usar Pino o Winston con transporte JSON
import { Logger } from '@nestjs/common';

// Nunca loggear datos sensibles
this.logger.log({
  event: 'login_success',
  userId: user.id,
  ip: request.ip,
  userAgent: request.headers['user-agent'],
  // NO: password, token, googleAccessToken
});
```

**3. Sanitización de logs — nunca loggear**
```typescript
// Interceptor para sanitizar antes de loggear
const SENSITIVE_FIELDS = ['password', 'token', 'refreshToken', 'accessToken', 'secret', 'key'];

function sanitize(obj: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) =>
      SENSITIVE_FIELDS.some(f => k.toLowerCase().includes(f)) ? [k, '[REDACTED]'] : [k, v]
    )
  );
}
```

**4. Alertas en CloudWatch**
```
Regla 1: "login_failed" count > 10 en 5 min para mismo IP → SNS Alert
Regla 2: "token_reuse_detected" → SNS Alert inmediato
Regla 3: Error 500 rate > 5% → SNS Alert
```

**5. Retención de logs**
```
Logs de auditoría de auth: 90 días mínimo
Logs de aplicación: 30 días
Compliance: definir según regulación aplicable
```

### Checklist
- [ ] Existe `AuditLogService` con métodos tipados por evento.
- [ ] Los logs son JSON (Pino/Winston configurado en NestJS).
- [ ] No existe ningún `console.log(user)`, `console.log(token)`, etc. en producción.
- [ ] CloudWatch Alarm configurada para `token_reuse_detected`.
- [ ] Los tests de integración de auth verifican que los eventos críticos se loggean.

---

## A10 — Server-Side Request Forgery (SSRF)

### Riesgos específicos del proyecto
- Integración con Google Calendar API: URLs controladas por el backend deben ser whitelisted.
- OAuth callback: `redirect_uri` puede ser manipulado para redirigir a servidor del atacante.
- Webhooks futuros: URLs provistas por el usuario para notificaciones.

### Reglas de implementación

**1. Whitelist de dominios para requests salientes**
```typescript
const ALLOWED_EXTERNAL_HOSTS = new Set([
  'accounts.google.com',
  'oauth2.googleapis.com',
  'www.googleapis.com',
  'calendar.googleapis.com',
]);

function assertAllowedHost(url: string) {
  const parsed = new URL(url);
  if (!ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname)) {
    throw new ForbiddenException(`External requests to ${parsed.hostname} are not allowed`);
  }
}
```

**2. redirect_uri en OAuth: validación server-side estricta (ver A04)**
```typescript
// Nunca usar redirect_uri directamente del query param sin validar
const redirect = assertAllowedRedirectUri(req.query.redirect_uri);
```

**3. AWS IMDSv2 — protección contra SSRF a metadata service**
```
En EC2 launch template / instance metadata:
  HttpPutResponseHopLimit: 1
  HttpTokens: required    ← fuerza IMDSv2, bloquea requests desde app
```

**4. Webhooks (post-MVP): validar URL antes de registrar**
```typescript
async registerWebhook(url: string) {
  const parsed = new URL(url);
  // Bloquear IPs privadas, loopback, metadata service
  const blocklist = ['localhost', '127.', '10.', '192.168.', '169.254.169.254'];
  if (blocklist.some(b => parsed.hostname.startsWith(b) || parsed.hostname === b)) {
    throw new BadRequestException('Webhook URL targets a private or reserved address');
  }
}
```

**5. HTTP client con timeout y sin seguir redirects a dominios no whitelisted**
```typescript
import axios from 'axios';

const httpClient = axios.create({
  timeout: 10_000,
  maxRedirects: 3,
});

// Interceptor para validar cada URL antes de ejecutar
httpClient.interceptors.request.use((config) => {
  assertAllowedHost(config.url!);
  return config;
});
```

### Checklist
- [ ] Toda request saliente del backend pasa por `assertAllowedHost()`.
- [ ] EC2 tiene IMDSv2 configurado (HttpTokens: required).
- [ ] `redirect_uri` de Google OAuth se valida contra whitelist hardcodeada.
- [ ] No existe ningún endpoint que acepte una URL del usuario y haga fetch desde el servidor (o, si existe, tiene validación explícita).

---

## Resumen de Dependencias de Seguridad

```
# Backend (NestJS)
pnpm add @nestjs/throttler helmet argon2 bcrypt
pnpm add class-validator class-transformer
pnpm add @nestjs/config
pnpm add google-auth-library           # verificación de tokens Google
pnpm add -D @types/bcrypt

# Frontend (React)
pnpm add dompurify                     # solo si se renderiza HTML de usuario
pnpm add -D @types/dompurify
```

---

## Matriz de Responsabilidades por Bounded Context

| Bounded Context | A01 | A02 | A03 | A07 | A09 |
|-----------------|-----|-----|-----|-----|-----|
| Identity & Access | Ownership checks | JWT/bcrypt | DTO validation | Token rotation | Auth events |
| Task Management | userId filter | — | DTO validation | — | CRUD events |
| Planning Engine | Port isolation | — | — | — | Plan events |
| Calendar Integration | — | Token encryption | — | OAuth verify | OAuth events |
| Audit & Support | — | Log sanitization | — | — | **Owner** |

---

## Consideraciones Post-MVP (Roadmap de Seguridad)

1. **MFA (TOTP/WebAuthn)** — A07, cuando el producto tenga tracción.
2. **Row-Level Security en PostgreSQL** — A01, al pasar a multi-tenant real.
3. **SAST en CI** (Semgrep o CodeQL) — A03/A08.
4. **Penetration testing** antes del launch público.
5. **Bug Bounty program** — post-launch.
6. **SOC2 / ISO 27001** — si el target de clientes lo requiere.
