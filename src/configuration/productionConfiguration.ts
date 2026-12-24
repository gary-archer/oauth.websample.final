import type {Configuration} from './configuration';

/*
 * This deployment uses Serverless APIs and AWS Cognito
 */
export const productionServerlessConfiguration = {
    bffBaseUrl: 'https://bff.authsamples.com',
} as Configuration;

/*
 * This deployment uses Kubernetes APIs and the Curity Identity Server
 */
export const productionCloudNativeConfiguration = {
    bffBaseUrl: 'https://bff.authsamples-k8s.com',
} as Configuration;
