import { registerAs } from "@nestjs/config";

export default registerAs('coffees', () => ({//register as function give name of the config as 'coffees' and return object that will be  merged with global config
    foo: 'bar',

}))
