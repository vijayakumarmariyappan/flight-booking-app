import * as pulumi from "@pulumi/pulumi";
/**
 * The component is referenced, not vendored, so it arrives in node_modules --
 * and it ships TypeScript. TypeScript will not emit for a file it resolved as
 * an external library, so loading it from here would otherwise fail with a
 * misleading "Unable to require `.d.ts` file".
 *
 * Enosis writes `build-components.cjs` and a `postinstall` that runs it into
 * every application whose template references a component by package, so by
 * the time this program runs the component is ordinary JavaScript and a plain
 * import is all it takes.
 */
import {
    ECSServiceStaticALB3,
    ECSServiceStaticALB3Args,
} from "enosis-iac-components/components/ecs-service-static-alb/ECSServiceStaticALB3";

const config = new pulumi.Config();

// Set `_loadBalancer` to have this service build its OWN load balancer --
// security group, listeners, certificate and DNS record -- one per
// application, the way the serverless templates do. The key and shape match
// `serverlessapi:_loadBalancer`, so a LOB describes its network once.
//
// Leave it unset to keep the shared-ALB behaviour below: a `<lob>-ecs` cluster
// stack, or a listener ARN the LOB pins.
interface LoadBalancerNetwork {
    internal?: boolean;
    vpcId: string;
    subnets: string[];
}

/**
 * The network, from whichever shape the stack carries.
 *
 * Two are accepted on purpose:
 *
 *   `_loadBalancer: { vpcId, subnets }`  the serverless templates' shape.
 *   `_vpcId` + `_subnetIds`              the flat pair Enosis spreads from a
 *                                        LOB's `accountResources`, where the
 *                                        subnet list travels as one
 *                                        comma-separated string.
 *
 * Either yields an own load balancer. Neither — an empty vpc id, or fewer than
 * two subnets — leaves the service on the shared-ALB path, so a LOB that has
 * not described its network yet is no worse off than it was.
 */
function resolveNetwork(): LoadBalancerNetwork | undefined {
    const explicit = config.getObject<LoadBalancerNetwork>("_loadBalancer");
    if (explicit?.vpcId && (explicit.subnets?.length ?? 0) >= 2) {
        return explicit;
    }

    const vpcId = (config.get("_vpcId") ?? "").trim();
    const subnets = (config.get("_subnetIds") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    if (!vpcId || subnets.length < 2) {
        return undefined;
    }
    return { internal: false, vpcId, subnets };
}

const _loadBalancer = resolveNetwork();
const _albSecurityGroupIds = config.getObject<string[]>("_albSecurityGroupIds");
const _clusterStackRefName = config.get("_clusterStackRefName");
const _clusterName = config.get("_clusterName");
const _staticListenerArn = config.get("_staticListenerArn");
const _staticListenerArnHttps = config.get("_staticListenerArnHttps");
const _staticLoadBalancerDnsName = config.get("_staticLoadBalancerDnsName");
const _containerPort = config.requireNumber("_containerPort");
const _appCodeUrl = config.require("_appCodeUrl");
const _appBranch = config.require("_appBranch");
const _appSubdir = config.require("_appSubdir");
const _recordName = config.require("_recordName");
const _domainSuffix = config.require("_domainSuffix");
const _environment = config.require("_environment");
const _appLayer = config.require("_appLayer");
const _enosisEnvVars = config.requireObject<Record<string, string>[]>("_enosisEnvVars") as Record<string, string>[];
const _appId = config.require("_appId");

// Read config values
const args: ECSServiceStaticALB3Args = {
    _loadBalancer,
    _albSecurityGroupIds,
    _clusterStackRefName,
    _clusterName,
    _staticListenerArn,
    _staticListenerArnHttps,
    _staticLoadBalancerDnsName,
    _containerPort,
    _appCodeUrl,
    _appBranch,
    _appSubdir,
    _recordName,
    _domainSuffix,
    _environment,
    _appLayer,
    _enosisEnvVars,
    _appId,
};

const eCSServiceStaticALB3 = new ECSServiceStaticALB3("ecsservicestaticalb3", args);
export const o_randomRandomString_0_id = eCSServiceStaticALB3.o_randomRandomString_0_id;
export const o_randomRandomString_0_result = eCSServiceStaticALB3.o_randomRandomString_0_result;
export const o_ecrRepository_0_arn = eCSServiceStaticALB3.o_ecrRepository_0_arn;
export const o_ecrRepository_0_id = eCSServiceStaticALB3.o_ecrRepository_0_id;
export const o_ecrRepository_0_registryId = eCSServiceStaticALB3.o_ecrRepository_0_registryId;
export const o_ecrRepository_0_repositoryUrl = eCSServiceStaticALB3.o_ecrRepository_0_repositoryUrl;
export const o_dockerBuildImage_0_id = eCSServiceStaticALB3.o_dockerBuildImage_0_id;
export const o_dockerBuildImage_0_ref = eCSServiceStaticALB3.o_dockerBuildImage_0_ref;
export const o_iamRole_0_arn = eCSServiceStaticALB3.o_iamRole_0_arn;
export const o_iamRole_0_id = eCSServiceStaticALB3.o_iamRole_0_id;
export const o_iamRolePolicyAttachment_0_id = eCSServiceStaticALB3.o_iamRolePolicyAttachment_0_id;
export const o_lbTargetGroup_0_arn = eCSServiceStaticALB3.o_lbTargetGroup_0_arn;
export const o_lbTargetGroup_0_arnSuffix = eCSServiceStaticALB3.o_lbTargetGroup_0_arnSuffix;
export const o_lbTargetGroup_0_id = eCSServiceStaticALB3.o_lbTargetGroup_0_id;
export const o_cloudwatchLogGroup_0_arn = eCSServiceStaticALB3.o_cloudwatchLogGroup_0_arn;
export const o_cloudwatchLogGroup_0_id = eCSServiceStaticALB3.o_cloudwatchLogGroup_0_id;
export const o_cloudwatchLogGroup_0_tags = eCSServiceStaticALB3.o_cloudwatchLogGroup_0_tags;
export const o_ecsTaskDefinition_0_arn = eCSServiceStaticALB3.o_ecsTaskDefinition_0_arn;
export const o_ecsTaskDefinition_0_arnWithoutRevision = eCSServiceStaticALB3.o_ecsTaskDefinition_0_arnWithoutRevision;
export const o_ecsTaskDefinition_0_id = eCSServiceStaticALB3.o_ecsTaskDefinition_0_id;
export const o_ecsService_0_id = eCSServiceStaticALB3.o_ecsService_0_id;
export const o_route53Record_0_fqdn = eCSServiceStaticALB3.o_route53Record_0_fqdn;
export const o_route53Record_0_id = eCSServiceStaticALB3.o_route53Record_0_id;
export const o_loadBalancer_0_arn = eCSServiceStaticALB3.o_loadBalancer_0_arn;
export const o_loadBalancer_0_dnsName = eCSServiceStaticALB3.o_loadBalancer_0_dnsName;
export const o_certificate_0_arn = eCSServiceStaticALB3.o_certificate_0_arn;
