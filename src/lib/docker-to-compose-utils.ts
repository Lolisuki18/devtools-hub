export interface DockerToComposeOptions {
  version: "none" | "3.8" | "3" | "2.4";
  envFormat: "object" | "array";
  quotePorts: boolean;
  autoDeclareVolumes: boolean;
  autoDeclareNetworks: boolean;
}

export const DEFAULT_DOCKER_OPTIONS: DockerToComposeOptions = {
  version: "none",
  envFormat: "object",
  quotePorts: true,
  autoDeclareVolumes: true,
  autoDeclareNetworks: true,
};

export interface DockerServiceAST {
  image: string;
  container_name?: string;
  restart?: string;
  ports: string[];
  expose: string[];
  environment: Array<{ key: string; value?: string }>;
  env_file: string[];
  volumes: string[];
  networks: string[];
  network_mode?: string;
  command: string[];
  entrypoint?: string;
  user?: string;
  working_dir?: string;
  hostname?: string;
  privileged?: boolean;
  stdin_open?: boolean;
  tty?: boolean;
  cap_add: string[];
  cap_drop: string[];
  labels: string[];
  dns: string[];
  extra_hosts: string[];
  shm_size?: string;
  platform?: string;
  read_only?: boolean;
  deploy?: {
    resources?: {
      limits?: {
        memory?: string;
        cpus?: string;
      };
    };
  };
}

export interface ParseResult {
  yaml: string;
  servicesCount: number;
  warnings: string[];
  errors: string[];
}

export interface DockerPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  command: string;
}

export const DOCKER_PRESETS: DockerPreset[] = [
  {
    id: "postgres",
    nameVi: "PostgreSQL Database",
    nameEn: "PostgreSQL Database",
    command: `docker run -d \\
  --name postgres-db \\
  -p 5432:5432 \\
  -e POSTGRES_DB=verdbench \\
  -e POSTGRES_USER=postgres \\
  -e POSTGRES_PASSWORD=secretpassword \\
  -v pgdata:/var/lib/postgresql/data \\
  --restart unless-stopped \\
  postgres:16-alpine`,
  },
  {
    id: "nginx",
    nameVi: "Nginx Reverse Proxy",
    nameEn: "Nginx Reverse Proxy",
    command: `docker run -d \\
  --name web-proxy \\
  -p 80:80 \\
  -p 443:443 \\
  -v ./nginx.conf:/etc/nginx/nginx.conf:ro \\
  -v ./html:/usr/share/nginx/html:ro \\
  --restart always \\
  nginx:alpine`,
  },
  {
    id: "redis",
    nameVi: "Redis Cache & Storage",
    nameEn: "Redis Cache & Storage",
    command: `docker run -d \\
  --name redis-cache \\
  -p 6379:6379 \\
  -v redis_data:/data \\
  --restart unless-stopped \\
  redis:7-alpine redis-server --appendonly yes --requirepass "mypassword"`,
  },
  {
    id: "fullstack-multi",
    nameVi: "WordPress + MySQL (2 Container)",
    nameEn: "WordPress + MySQL (Multi-service)",
    command: `docker run -d \\
  --name db-mysql \\
  -e MYSQL_ROOT_PASSWORD=somewordpress \\
  -e MYSQL_DATABASE=wordpress \\
  -e MYSQL_USER=wordpress \\
  -e MYSQL_PASSWORD=wordpress \\
  -v mysql_data:/var/lib/mysql \\
  --network wp-net \\
  mysql:5.7

docker run -d \\
  --name site-wordpress \\
  -p 8080:80 \\
  -e WORDPRESS_DB_HOST=db-mysql:3306 \\
  -e WORDPRESS_DB_USER=wordpress \\
  -e WORDPRESS_DB_PASSWORD=wordpress \\
  -e WORDPRESS_DB_NAME=wordpress \\
  -v wp_files:/var/www/html \\
  --network wp-net \\
  wordpress:latest`,
  },
  {
    id: "mongodb",
    nameVi: "MongoDB Database",
    nameEn: "MongoDB Database",
    command: `docker run -d \\
  --name mongo-server \\
  -p 27017:27017 \\
  -e MONGO_INITDB_ROOT_USERNAME=admin \\
  -e MONGO_INITDB_ROOT_PASSWORD=supersecret \\
  -v mongo_storage:/data/db \\
  --restart unless-stopped \\
  mongo:7.0`,
  },
];

export function tokenizeCommandLine(cli: string): string[] {
  const normalized = cli
    .replace(/\\\r?\n/g, " ")
    .replace(/`\r?\n/g, " ")
    .trim();

  const tokens: string[] = [];
  let current = "";
  let inDouble = false;
  let inSingle = false;
  let escape = false;

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];

    if (escape) {
      current += char;
      escape = false;
      continue;
    }

    if (char === "\\") {
      escape = true;
      continue;
    }

    if (char === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }

    if (char === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }

    if (/\s/.test(char) && !inDouble && !inSingle) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
      continue;
    }

    current += char;
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

export function parseDockerRunCommands(
  rawInput: string,
  options: DockerToComposeOptions = DEFAULT_DOCKER_OPTIONS,
  lang: "vi" | "en" = "en"
): ParseResult {
  const isVi = lang === "vi";
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      yaml: "",
      servicesCount: 0,
      warnings: [],
      errors: [],
    };
  }

  // Split multiple docker run commands (e.g. if user pastes 2+ docker run lines)
  const commandBlocks = trimmed
    .split(/(?=(?:sudo\s+)?(?:docker(?:\s+container)?\s+run|podman\s+run)\b)/gi)
    .map((s) => s.trim())
    .filter(Boolean);

  const services: Record<string, DockerServiceAST> = {};
  const allNamedVolumes = new Set<string>();
  const allNetworks = new Set<string>();
  const warnings: string[] = [];
  const errors: string[] = [];

  for (let blockIdx = 0; blockIdx < commandBlocks.length; blockIdx++) {
    const rawCmd = commandBlocks[blockIdx];
    const tokens = tokenizeCommandLine(rawCmd);

    if (tokens.length === 0) continue;

    let idx = 0;
    if (tokens[idx] === "sudo") idx++;
    if (tokens[idx] === "podman") {
      idx++;
    } else if (tokens[idx] === "docker") {
      idx++;
      if (tokens[idx] === "container") idx++;
    }

    if (tokens[idx] === "run") {
      idx++;
    } else {
      errors.push(
        isVi
          ? `Lệnh thứ ${blockIdx + 1} không nhận diện được cú pháp 'docker run' hoặc 'podman run'.`
          : `Command #${blockIdx + 1}: Unrecognized syntax, expected 'docker run' or 'podman run'.`
      );
      continue;
    }

    const service: DockerServiceAST = {
      image: "",
      ports: [],
      expose: [],
      environment: [],
      env_file: [],
      volumes: [],
      networks: [],
      command: [],
      cap_add: [],
      cap_drop: [],
      labels: [],
      dns: [],
      extra_hosts: [],
    };

    while (idx < tokens.length) {
      const token = tokens[idx];

      // Non-flag token: must be image name (and followed by optional command)
      if (!token.startsWith("-")) {
        if (!service.image) {
          service.image = token;
          idx++;
          while (idx < tokens.length) {
            service.command.push(tokens[idx]);
            idx++;
          }
          break;
        }
      }

      // Check key=val format e.g. --name=my-app
      let flag = token;
      let inlineVal: string | null = null;
      const eqPos = token.indexOf("=");
      if (eqPos !== -1 && token.startsWith("--")) {
        flag = token.substring(0, eqPos);
        inlineVal = token.substring(eqPos + 1);
      }

      const getVal = (): string => {
        if (inlineVal !== null) return inlineVal;
        idx++;
        if (idx < tokens.length && !tokens[idx].startsWith("-")) {
          return tokens[idx];
        }
        return "";
      };

      switch (flag) {
        case "-d":
        case "--detach":
          // Standard in docker compose (compose up -d)
          break;

        case "--rm":
          // Ephemeral container flag, skipped in compose
          break;

        case "-i":
        case "--interactive":
          service.stdin_open = true;
          break;

        case "-t":
        case "--tty":
          service.tty = true;
          break;

        case "-it":
        case "-ti":
          service.stdin_open = true;
          service.tty = true;
          break;

        case "--name": {
          const v = getVal();
          if (v) service.container_name = v;
          break;
        }

        case "-p":
        case "--publish": {
          const v = getVal();
          if (v) service.ports.push(v);
          break;
        }

        case "--expose": {
          const v = getVal();
          if (v) service.expose.push(v);
          break;
        }

        case "-e":
        case "--env": {
          const v = getVal();
          if (v) {
            const splitPos = v.indexOf("=");
            if (splitPos !== -1) {
              service.environment.push({
                key: v.substring(0, splitPos),
                value: v.substring(splitPos + 1),
              });
            } else {
              service.environment.push({ key: v });
            }
          }
          break;
        }

        case "--env-file": {
          const v = getVal();
          if (v) service.env_file.push(v);
          break;
        }

        case "-v":
        case "--volume": {
          let v = getVal();
          if (v) {
            // Replace $(pwd) or ${PWD} with .
            v = v.replace(/\$\(pwd\)/gi, ".").replace(/\$\{PWD\}/gi, ".");
            service.volumes.push(v);

            // Check if it's a named volume (not bind mount)
            const src = v.split(":")[0];
            const isBindMount =
              src.startsWith(".") ||
              src.startsWith("/") ||
              src.startsWith("~") ||
              /^[a-zA-Z]:[\\/]/.test(src);

            if (!isBindMount && src) {
              allNamedVolumes.add(src);
            }
          }
          break;
        }

        case "--net":
        case "--network": {
          const v = getVal();
          if (v) {
            if (v === "host" || v === "bridge" || v === "none") {
              service.network_mode = v;
            } else {
              service.networks.push(v);
              allNetworks.add(v);
            }
          }
          break;
        }

        case "--restart": {
          const v = getVal();
          if (v) service.restart = v;
          break;
        }

        case "-w":
        case "--workdir": {
          const v = getVal();
          if (v) service.working_dir = v;
          break;
        }

        case "-u":
        case "--user": {
          const v = getVal();
          if (v) service.user = v;
          break;
        }

        case "--entrypoint": {
          const v = getVal();
          if (v) service.entrypoint = v;
          break;
        }

        case "-h":
        case "--hostname": {
          const v = getVal();
          if (v) service.hostname = v;
          break;
        }

        case "--privileged": {
          service.privileged = true;
          break;
        }

        case "--read-only": {
          service.read_only = true;
          break;
        }

        case "--platform": {
          const v = getVal();
          if (v) service.platform = v;
          break;
        }

        case "--shm-size": {
          const v = getVal();
          if (v) service.shm_size = v;
          break;
        }

        case "--dns": {
          const v = getVal();
          if (v) service.dns.push(v);
          break;
        }

        case "--add-host": {
          const v = getVal();
          if (v) service.extra_hosts.push(v);
          break;
        }

        case "--cap-add": {
          const v = getVal();
          if (v) service.cap_add.push(v);
          break;
        }

        case "--cap-drop": {
          const v = getVal();
          if (v) service.cap_drop.push(v);
          break;
        }

        case "-l":
        case "--label": {
          const v = getVal();
          if (v) service.labels.push(v);
          break;
        }

        case "-m":
        case "--memory": {
          const v = getVal();
          if (v) {
            service.deploy = service.deploy || { resources: { limits: {} } };
            if (!service.deploy.resources) service.deploy.resources = { limits: {} };
            if (!service.deploy.resources.limits) service.deploy.resources.limits = {};
            service.deploy.resources.limits.memory = v;
          }
          break;
        }

        case "--cpus": {
          const v = getVal();
          if (v) {
            service.deploy = service.deploy || { resources: { limits: {} } };
            if (!service.deploy.resources) service.deploy.resources = { limits: {} };
            if (!service.deploy.resources.limits) service.deploy.resources.limits = {};
            service.deploy.resources.limits.cpus = v;
          }
          break;
        }

        default:
          // Check combined short flags like -dit
          if (token.startsWith("-") && !token.startsWith("--") && token.length > 2) {
            if (token.includes("i")) service.stdin_open = true;
            if (token.includes("t")) service.tty = true;
          } else {
            warnings.push(
              isVi
                ? `Cờ chưa hỗ trợ hoặc bị bỏ qua: '${token}'`
                : `Unsupported or ignored flag: '${token}'`
            );
          }
          break;
      }

      idx++;
    }

    if (!service.image) {
      errors.push(
        isVi
          ? `Lệnh thứ ${blockIdx + 1}: Không tìm thấy tên Docker image (ví dụ: postgres:16). Vui lòng kiểm tra lại câu lệnh.`
          : `Command #${blockIdx + 1}: Missing Docker image name (e.g., postgres:16). Please check the command.`
      );
      continue;
    }

    // Determine service key name
    let sKey = "app";
    if (service.container_name) {
      sKey = service.container_name.toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    } else if (service.image) {
      const parts = service.image.split("/").pop()?.split(":")[0];
      if (parts) {
        sKey = parts.toLowerCase().replace(/[^a-z0-9_-]/g, "-");
      }
    }

    if (!sKey || sKey === "-") sKey = `service_${blockIdx + 1}`;

    let uniqueKey = sKey;
    let suffix = 2;
    while (services[uniqueKey]) {
      uniqueKey = `${sKey}_${suffix++}`;
    }

    services[uniqueKey] = service;
  }

  const sKeys = Object.keys(services);
  if (sKeys.length === 0 && errors.length === 0) {
    errors.push(
      isVi
        ? "Không tìm thấy lệnh docker run hợp lệ nào."
        : "No valid docker run commands found."
    );
  }

  if (errors.length > 0 && sKeys.length === 0) {
    return {
      yaml: "",
      servicesCount: 0,
      warnings,
      errors,
    };
  }

  // Generate YAML string
  const yaml = generateComposeYaml(services, allNamedVolumes, allNetworks, options);

  return {
    yaml,
    servicesCount: sKeys.length,
    warnings,
    errors,
  };
}

function escapeYamlString(val: string): string {
  if (
    /[:#\[\]{},&*?|<>=!%@\\`"'\n]/.test(val) ||
    val.trim() !== val ||
    /^(true|false|null|yes|no|on|off)$/i.test(val) ||
    /^[0-9]/.test(val)
  ) {
    return JSON.stringify(val);
  }
  return val;
}

function generateComposeYaml(
  services: Record<string, DockerServiceAST>,
  namedVolumes: Set<string>,
  customNetworks: Set<string>,
  options: DockerToComposeOptions
): string {
  const lines: string[] = [];

  // Version header
  if (options.version !== "none") {
    lines.push(`version: '${options.version}'`);
    lines.push("");
  }

  lines.push("services:");

  for (const [sName, s] of Object.entries(services)) {
    lines.push(`  ${sName}:`);
    lines.push(`    image: ${s.image}`);

    if (s.container_name) {
      lines.push(`    container_name: ${escapeYamlString(s.container_name)}`);
    }

    if (s.restart) {
      lines.push(`    restart: ${s.restart}`);
    }

    if (s.network_mode) {
      lines.push(`    network_mode: ${s.network_mode}`);
    }

    if (s.platform) {
      lines.push(`    platform: ${s.platform}`);
    }

    if (s.user) {
      lines.push(`    user: ${escapeYamlString(s.user)}`);
    }

    if (s.working_dir) {
      lines.push(`    working_dir: ${escapeYamlString(s.working_dir)}`);
    }

    if (s.hostname) {
      lines.push(`    hostname: ${escapeYamlString(s.hostname)}`);
    }

    if (s.privileged) {
      lines.push("    privileged: true");
    }

    if (s.stdin_open) {
      lines.push("    stdin_open: true");
    }

    if (s.tty) {
      lines.push("    tty: true");
    }

    if (s.read_only) {
      lines.push("    read_only: true");
    }

    if (s.shm_size) {
      lines.push(`    shm_size: ${s.shm_size}`);
    }

    if (s.entrypoint) {
      lines.push(`    entrypoint: ${escapeYamlString(s.entrypoint)}`);
    }

    if (s.command.length > 0) {
      if (s.command.length === 1 && !/\s/.test(s.command[0])) {
        lines.push(`    command: ${s.command[0]}`);
      } else {
        const cmdStr = s.command.map((c) => JSON.stringify(c)).join(", ");
        lines.push(`    command: [${cmdStr}]`);
      }
    }

    // Ports
    if (s.ports.length > 0) {
      lines.push("    ports:");
      for (const p of s.ports) {
        if (options.quotePorts) {
          lines.push(`      - "${p}"`);
        } else {
          lines.push(`      - ${p}`);
        }
      }
    }

    // Expose
    if (s.expose.length > 0) {
      lines.push("    expose:");
      for (const exp of s.expose) {
        lines.push(`      - "${exp}"`);
      }
    }

    // Environment
    if (s.environment.length > 0) {
      lines.push("    environment:");
      if (options.envFormat === "object") {
        for (const env of s.environment) {
          if (env.value !== undefined) {
            lines.push(`      ${env.key}: ${escapeYamlString(env.value)}`);
          } else {
            lines.push(`      - ${env.key}`);
          }
        }
      } else {
        for (const env of s.environment) {
          if (env.value !== undefined) {
            lines.push(`      - ${env.key}=${env.value}`);
          } else {
            lines.push(`      - ${env.key}`);
          }
        }
      }
    }

    // Env file
    if (s.env_file.length > 0) {
      lines.push("    env_file:");
      for (const ef of s.env_file) {
        lines.push(`      - ${ef}`);
      }
    }

    // Volumes
    if (s.volumes.length > 0) {
      lines.push("    volumes:");
      for (const v of s.volumes) {
        lines.push(`      - ${v}`);
      }
    }

    // Networks
    if (s.networks.length > 0) {
      lines.push("    networks:");
      for (const net of s.networks) {
        lines.push(`      - ${net}`);
      }
    }

    // DNS
    if (s.dns.length > 0) {
      lines.push("    dns:");
      for (const d of s.dns) {
        lines.push(`      - ${d}`);
      }
    }

    // Extra hosts
    if (s.extra_hosts.length > 0) {
      lines.push("    extra_hosts:");
      for (const eh of s.extra_hosts) {
        lines.push(`      - "${eh}"`);
      }
    }

    // Cap add
    if (s.cap_add.length > 0) {
      lines.push("    cap_add:");
      for (const cap of s.cap_add) {
        lines.push(`      - ${cap}`);
      }
    }

    // Cap drop
    if (s.cap_drop.length > 0) {
      lines.push("    cap_drop:");
      for (const cap of s.cap_drop) {
        lines.push(`      - ${cap}`);
      }
    }

    // Labels
    if (s.labels.length > 0) {
      lines.push("    labels:");
      for (const lbl of s.labels) {
        lines.push(`      - "${lbl}"`);
      }
    }

    // Deploy / Resources
    if (s.deploy?.resources?.limits) {
      lines.push("    deploy:");
      lines.push("      resources:");
      lines.push("        limits:");
      if (s.deploy.resources.limits.memory) {
        lines.push(`          memory: ${s.deploy.resources.limits.memory}`);
      }
      if (s.deploy.resources.limits.cpus) {
        lines.push(`          cpus: '${s.deploy.resources.limits.cpus}'`);
      }
    }

    lines.push("");
  }

  // Top-level named volumes
  if (options.autoDeclareVolumes && namedVolumes.size > 0) {
    lines.push("volumes:");
    for (const vol of Array.from(namedVolumes).sort()) {
      lines.push(`  ${vol}:`);
    }
    lines.push("");
  }

  // Top-level networks
  if (options.autoDeclareNetworks && customNetworks.size > 0) {
    lines.push("networks:");
    for (const net of Array.from(customNetworks).sort()) {
      lines.push(`  ${net}:`);
      lines.push("    external: true");
    }
    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}
