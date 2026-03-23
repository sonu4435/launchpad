import {
  Route53Client,
  ChangeResourceRecordSetsCommand,
  type Change,
} from '@aws-sdk/client-route-53';

interface ARecordOptions {
  subdomain: string;
  ip: string;
}

/**
 * Route53Service
 *
 * Manages DNS records so deployed apps get a real subdomain.
 *
 * HOW IT WORKS:
 * 1. You own a domain (e.g., launchpad.app) managed in Route 53
 * 2. Route 53 has a "Hosted Zone" for your domain
 * 3. We create an A record: <subdomain>.launchpad.app → <EC2 IP>
 * 4. DNS propagates in 60-300 seconds (TTL dependent)
 * 5. User can now visit https://my-app-abc123.launchpad.app
 *
 * WHY TTL=60?
 * TTL (Time To Live) controls how long DNS resolvers cache the record.
 * Low TTL = faster updates if the IP changes (useful for deployments).
 * High TTL = better performance (less DNS lookups).
 * 60 seconds is a good balance for a deployment platform.
 *
 * FREE TIER: $0.50/hosted zone/month (not free, but minimal cost)
 */
export class Route53Service {
  private client: Route53Client;
  private hostedZoneId: string;
  private baseDomain: string;

  constructor() {
    this.client = new Route53Client({
      region: 'us-east-1', // Route 53 is a global service, always us-east-1
    });
    this.hostedZoneId = process.env.AWS_ROUTE53_HOSTED_ZONE_ID!;
    this.baseDomain = process.env.DEPLOYMENT_BASE_DOMAIN!;
  }

  /** Create an A record pointing subdomain.domain.com to an IP */
  async createARecord(options: ARecordOptions): Promise<void> {
    const { subdomain, ip } = options;
    const fullDomain = `${subdomain}.${this.baseDomain}`;

    const change: Change = {
      Action: 'UPSERT', // Create if not exists, update if it does
      ResourceRecordSet: {
        Name: fullDomain,
        Type: 'A',
        TTL: 60,
        ResourceRecords: [{ Value: ip }],
      },
    };

    await this.client.send(
      new ChangeResourceRecordSetsCommand({
        HostedZoneId: this.hostedZoneId,
        ChangeBatch: {
          Comment: `Launchpad deployment: ${subdomain}`,
          Changes: [change],
        },
      })
    );
  }

  /** Delete a DNS record (when deployment is stopped) */
  async deleteARecord(subdomain: string, ip: string): Promise<void> {
    const fullDomain = `${subdomain}.${this.baseDomain}`;

    const change: Change = {
      Action: 'DELETE',
      ResourceRecordSet: {
        Name: fullDomain,
        Type: 'A',
        TTL: 60,
        ResourceRecords: [{ Value: ip }],
      },
    };

    await this.client.send(
      new ChangeResourceRecordSetsCommand({
        HostedZoneId: this.hostedZoneId,
        ChangeBatch: {
          Changes: [change],
        },
      })
    );
  }
}
