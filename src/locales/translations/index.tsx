import {useTranslations} from "next-intl";

export const useGetTranslations = () => {
    const tApp = useTranslations('app');

    return {tApp};
};